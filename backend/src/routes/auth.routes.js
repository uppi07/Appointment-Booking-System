const router = require("express").Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { z } = require("zod");
const User = require("../models/User");
const Availability = require("../models/Availability");

const registerSchema = z.object({
  role: z.enum(["customer", "consultant"]),
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
  businessId: z.string().trim().min(3).optional().or(z.literal(""))
});

router.post("/register", async (req, res, next) => {
  try {
    const data = registerSchema.parse(req.body);

    const exists = await User.findOne({ email: data.email.toLowerCase() });
    if (exists) return res.status(409).json({ message: "Email already exists" });

    const passwordHash = await bcrypt.hash(data.password, 10);

    if (data.role === "consultant" && !data.businessId) {
      return res.status(400).json({ message: "Business ID is required for consultants" });
    }

    const user = await User.create({
      role: data.role,
      name: data.name,
      email: data.email.toLowerCase(),
      passwordHash,
      businessId: data.role === "consultant" ? data.businessId : undefined
    });

    // Create default availability doc for consultants
    if (user.role === "consultant") {
      await Availability.create({
        consultantId: user._id,
        weekly: [
          { dayOfWeek: 1, startTime: "09:00", endTime: "17:00", slotMinutes: 30, breaks: [{ startTime: "13:00", endTime: "14:00" }] },
          { dayOfWeek: 2, startTime: "09:00", endTime: "17:00", slotMinutes: 30, breaks: [{ startTime: "13:00", endTime: "14:00" }] },
          { dayOfWeek: 3, startTime: "09:00", endTime: "17:00", slotMinutes: 30, breaks: [{ startTime: "13:00", endTime: "14:00" }] },
          { dayOfWeek: 4, startTime: "09:00", endTime: "17:00", slotMinutes: 30, breaks: [{ startTime: "13:00", endTime: "14:00" }] },
          { dayOfWeek: 5, startTime: "09:00", endTime: "16:00", slotMinutes: 30, breaks: [{ startTime: "12:30", endTime: "13:30" }] }
        ]
      });
    }

    const token = jwt.sign(
      { id: user._id.toString(), role: user.role, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.status(201).json({
      token,
      user: { id: user._id, role: user.role, name: user.name, email: user.email }
    });
  } catch (e) {
    next(e);
  }
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1)
});

router.post("/login", async (req, res, next) => {
  try {
    const data = loginSchema.parse(req.body);
    const user = await User.findOne({ email: data.email.toLowerCase() });
    if (!user) return res.status(401).json({ message: "Invalid credentials" });

    const ok = await bcrypt.compare(data.password, user.passwordHash);
    if (!ok) return res.status(401).json({ message: "Invalid credentials" });

    const token = jwt.sign(
      { id: user._id.toString(), role: user.role, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      token,
      user: { id: user._id, role: user.role, name: user.name, email: user.email }
    });
  } catch (e) {
    next(e);
  }
});

module.exports = router;
