const router = require("express").Router();
const { z } = require("zod");
const User = require("../models/User");
const { getAvailableSlots } = require("../services/slots.service");

router.get("/consultants", async (req, res, next) => {
  try {
    const consultants = await User.find({ role: "consultant" })
      .select("name email timezone")
      .sort({ createdAt: -1 })
      .lean();

    res.json({ consultants });
  } catch (e) {
    next(e);
  }
});

router.get("/consultants/:consultantId", async (req, res, next) => {
  try {
    const schema = z.object({ consultantId: z.string().min(1) });
    const { consultantId } = schema.parse({ consultantId: req.params.consultantId });

    const consultant = await User.findOne({ _id: consultantId, role: "consultant" })
      .select("name email timezone createdAt")
      .lean();

    if (!consultant) return res.status(404).json({ message: "Consultant not found" });

    res.json({ consultant });
  } catch (e) {
    next(e);
  }
});

router.get("/consultants/:consultantId/slots", async (req, res, next) => {
  try {
    const schema = z.object({
      consultantId: z.string().min(1),
      date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/)
    });

    const { consultantId, date } = schema.parse({ consultantId: req.params.consultantId, date: req.query.date });

    const slots = await getAvailableSlots({ consultantId, dateKey: date });

    res.json({ date, slots });
  } catch (e) {
    next(e);
  }
});

module.exports = router;
