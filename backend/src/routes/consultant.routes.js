const router = require("express").Router();
const { z } = require("zod");
const { auth } = require("../middleware/auth");
const Availability = require("../models/Availability");
const Appointment = require("../models/Appointment");

router.get("/availability", auth("consultant"), async (req, res, next) => {
  try {
    const doc = await Availability.findOne({ consultantId: req.user.id }).lean();
    res.json({ availability: doc });
  } catch (e) {
    next(e);
  }
});

router.put("/availability", auth("consultant"), async (req, res, next) => {
  try {
    const schema = z.object({
      weekly: z.array(z.object({
        dayOfWeek: z.number().min(0).max(6),
        startTime: z.string().min(4),
        endTime: z.string().min(4),
        slotMinutes: z.number().min(5).max(240).optional(),
        breaks: z.array(z.object({ startTime: z.string(), endTime: z.string() })).optional()
      }))
    });

    const data = schema.parse(req.body);

    const updated = await Availability.findOneAndUpdate(
      { consultantId: req.user.id },
      { $set: { weekly: data.weekly } },
      { new: true, upsert: true }
    );

    res.json({ availability: updated });
  } catch (e) {
    next(e);
  }
});

router.post("/availability/exceptions", auth("consultant"), async (req, res, next) => {
  try {
    const schema = z.object({
      date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      blocks: z.array(z.object({
        startAt: z.string().datetime(),
        endAt: z.string().datetime(),
        note: z.string().optional()
      })).min(1)
    });

    const data = schema.parse(req.body);

    const doc = await Availability.findOne({ consultantId: req.user.id });
    if (!doc) {
      const created = await Availability.create({ consultantId: req.user.id, weekly: [], exceptions: [data] });
      return res.json({ availability: created });
    }

    const idx = doc.exceptions.findIndex((e) => e.date === data.date);
    if (idx >= 0) doc.exceptions[idx] = { date: data.date, blocks: data.blocks.map(b => ({ ...b, startAt: new Date(b.startAt), endAt: new Date(b.endAt) })) };
    else doc.exceptions.push({ date: data.date, blocks: data.blocks.map(b => ({ ...b, startAt: new Date(b.startAt), endAt: new Date(b.endAt) })) });

    await doc.save();
    res.json({ availability: doc });
  } catch (e) {
    next(e);
  }
});

router.get("/schedule", auth("consultant"), async (req, res, next) => {
  try {
    const from = req.query.from ? new Date(req.query.from) : new Date(Date.now());
    const to = req.query.to ? new Date(req.query.to) : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    const items = await Appointment.find({
      consultantId: req.user.id,
      startAt: { $gte: from, $lte: to }
    })
      .sort({ startAt: 1 })
      .populate("customerId", "name email")
      .lean();

    res.json({ from, to, appointments: items });
  } catch (e) {
    next(e);
  }
});

module.exports = router;
