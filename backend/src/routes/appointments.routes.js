const router = require("express").Router();
const { z } = require("zod");
const Appointment = require("../models/Appointment");
const User = require("../models/User");
const { auth } = require("../middleware/auth");
const { sendEmail } = require("../config/mail");
const { bookingConfirmation, cancellationEmail } = require("../services/emailTemplates");

router.post("/", auth("customer"), async (req, res, next) => {
  try {
    const schema = z.object({
      consultantId: z.string().min(1),
      startAt: z.string().datetime(),
      endAt: z.string().datetime()
    });
    const data = schema.parse(req.body);

    const startAt = new Date(data.startAt);
    const endAt = new Date(data.endAt);
    if (startAt.getTime() < Date.now()) return res.status(400).json({ message: "Slot must be in the future" });

    const consultant = await User.findById(data.consultantId).lean();
    if (!consultant || consultant.role !== "consultant") return res.status(404).json({ message: "Consultant not found" });

    const customer = await User.findById(req.user.id).lean();
    if (!customer) return res.status(404).json({ message: "Customer not found" });

    // Reminder schedule (simple)
    const reminders = [
      { type: "24h", at: new Date(startAt.getTime() - 24 * 60 * 60 * 1000) },
      { type: "2h", at: new Date(startAt.getTime() - 2 * 60 * 60 * 1000) }
    ].filter(r => r.at.getTime() > Date.now()); // only future reminders

    let appt;
    try {
      appt = await Appointment.create({
        consultantId: data.consultantId,
        customerId: req.user.id,
        customerEmailSnapshot: customer.email,
        startAt,
        endAt,
        status: "booked",
        reminders
      });
    } catch (e) {
      // Duplicate key = already booked
      if (e.code === 11000) return res.status(409).json({ message: "That slot was just booked. Please pick another." });
      throw e;
    }

    // Email confirmation
    await sendEmail({
      to: customer.email,
      subject: "Appointment Confirmed",
      html: bookingConfirmation({
        customerName: customer.name,
        consultantName: consultant.name,
        startAtIso: appt.startAt.toISOString(),
        appUrl: process.env.APP_URL || ""
      })
    });

    res.status(201).json({ appointment: appt });
  } catch (e) {
    next(e);
  }
});

router.get("/my", auth(), async (req, res, next) => {
  try {
    const filter = req.user.role === "customer"
      ? { customerId: req.user.id }
      : { consultantId: req.user.id };

    const items = await Appointment.find(filter)
      .sort({ startAt: 1 })
      .populate("consultantId", "name email")
      .populate("customerId", "name email")
      .lean();

    res.json({ appointments: items });
  } catch (e) {
    next(e);
  }
});

router.post("/:id/cancel", auth(), async (req, res, next) => {
  try {
    const schema = z.object({ reason: z.string().optional() });
    const { reason } = schema.parse(req.body || {});

    const appt = await Appointment.findById(req.params.id);
    if (!appt) return res.status(404).json({ message: "Not found" });

    const isOwner =
      (req.user.role === "customer" && appt.customerId.toString() === req.user.id) ||
      (req.user.role === "consultant" && appt.consultantId.toString() === req.user.id);

    if (!isOwner) return res.status(403).json({ message: "Forbidden" });
    if (appt.status !== "booked") return res.status(400).json({ message: "Only booked appointments can be cancelled" });

    appt.status = "cancelled";
    appt.cancelledAt = new Date();
    appt.cancelReason = reason || null;
    await appt.save();

    const customer = await User.findById(appt.customerId).lean();
    const consultant = await User.findById(appt.consultantId).lean();

    await sendEmail({
      to: customer.email,
      subject: "Appointment Cancelled",
      html: cancellationEmail({
        customerName: customer.name,
        consultantName: consultant.name,
        startAtIso: appt.startAt.toISOString()
      })
    });

    res.json({ appointment: appt });
  } catch (e) {
    next(e);
  }
});

router.post("/:id/reschedule", auth("customer"), async (req, res, next) => {
  try {
    const schema = z.object({
      startAt: z.string().datetime(),
      endAt: z.string().datetime()
    });
    const data = schema.parse(req.body);

    const appt = await Appointment.findById(req.params.id);
    if (!appt) return res.status(404).json({ message: "Not found" });
    if (appt.customerId.toString() !== req.user.id) return res.status(403).json({ message: "Forbidden" });
    if (appt.status !== "booked") return res.status(400).json({ message: "Only booked appointments can be rescheduled" });

    const newStart = new Date(data.startAt);
    const newEnd = new Date(data.endAt);

    // Cancel old appointment first (free slot)
    appt.status = "cancelled";
    appt.cancelledAt = new Date();
    appt.cancelReason = "Rescheduled";
    await appt.save();

    // Create new appointment (conflict-protected)
    let nextAppt;
    try {
      nextAppt = await Appointment.create({
        consultantId: appt.consultantId,
        customerId: appt.customerId,
        customerEmailSnapshot: appt.customerEmailSnapshot,
        startAt: newStart,
        endAt: newEnd,
        status: "booked",
        rescheduledFrom: appt._id,
        reminders: [
          { type: "24h", at: new Date(newStart.getTime() - 24 * 60 * 60 * 1000) },
          { type: "2h", at: new Date(newStart.getTime() - 2 * 60 * 60 * 1000) }
        ].filter(r => r.at.getTime() > Date.now())
      });
    } catch (e) {
      if (e.code === 11000) return res.status(409).json({ message: "That new slot was just booked. Pick another." });
      throw e;
    }

    res.json({ old: appt, appointment: nextAppt });
  } catch (e) {
    next(e);
  }
});

module.exports = router;
