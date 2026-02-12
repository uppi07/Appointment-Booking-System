const mongoose = require("mongoose");

const ReminderSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ["24h", "2h"], required: true },
    at: { type: Date, required: true },
    sentAt: { type: Date, default: null }
  },
  { _id: false }
);

const AppointmentSchema = new mongoose.Schema(
  {
    consultantId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },

    customerEmailSnapshot: { type: String, required: true },

    startAt: { type: Date, required: true },
    endAt: { type: Date, required: true },

    status: { type: String, enum: ["booked", "cancelled", "completed"], default: "booked" },

    cancelledAt: { type: Date, default: null },
    cancelReason: { type: String, default: null },

    rescheduledFrom: { type: mongoose.Schema.Types.ObjectId, ref: "Appointment", default: null },

    reminders: { type: [ReminderSchema], default: [] }
  },
  { timestamps: true }
);

// Hard guarantee: prevent double-booking for "booked" appointments.
// Unique: consultantId + startAt where status="booked"
AppointmentSchema.index(
  { consultantId: 1, startAt: 1 },
  { unique: true, partialFilterExpression: { status: "booked" } }
);

AppointmentSchema.index({ customerId: 1, startAt: 1 });
AppointmentSchema.index({ consultantId: 1, startAt: 1, status: 1 });

module.exports = mongoose.model("Appointment", AppointmentSchema);
