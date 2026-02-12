const mongoose = require("mongoose");

const BreakSchema = new mongoose.Schema(
  { startTime: String, endTime: String },
  { _id: false }
);

const WeeklyRuleSchema = new mongoose.Schema(
  {
    dayOfWeek: { type: Number, min: 0, max: 6, required: true }, // 0=Sun
    startTime: { type: String, required: true }, // "09:00"
    endTime: { type: String, required: true },   // "17:00"
    slotMinutes: { type: Number, default: 30 },
    breaks: { type: [BreakSchema], default: [] }
  },
  { _id: false }
);

const BlockSchema = new mongoose.Schema(
  { startAt: Date, endAt: Date, note: String },
  { _id: false }
);

const ExceptionSchema = new mongoose.Schema(
  {
    date: { type: String, required: true }, // "YYYY-MM-DD"
    blocks: { type: [BlockSchema], default: [] }
  },
  { _id: false }
);

const AvailabilitySchema = new mongoose.Schema(
  {
    consultantId: { type: mongoose.Schema.Types.ObjectId, ref: "User", unique: true, required: true },
    weekly: { type: [WeeklyRuleSchema], default: [] },
    exceptions: { type: [ExceptionSchema], default: [] }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Availability", AvailabilitySchema);
