const cron = require("node-cron");
const Appointment = require("../models/Appointment");
const User = require("../models/User");
const { sendEmail } = require("../config/mail");
const { reminderEmail } = require("../services/emailTemplates");

function startReminderWorker() {
  // Every minute (MVP). Production: use a separate worker + queue.
  cron.schedule("* * * * *", async () => {
    try {
      const now = new Date();

      // Find appointments with reminders due and not sent
      const appts = await Appointment.find({
        status: "booked",
        reminders: { $elemMatch: { at: { $lte: now }, sentAt: null } }
      }).limit(25);

      for (const appt of appts) {
        const customer = await User.findById(appt.customerId).lean();
        const consultant = await User.findById(appt.consultantId).lean();
        if (!customer || !consultant) continue;

        // Send all due reminders for this appointment
        let changed = false;
        for (const r of appt.reminders) {
          if (r.sentAt == null && r.at <= now) {
            await sendEmail({
              to: customer.email,
              subject: "Appointment Reminder",
              html: reminderEmail({
                customerName: customer.name,
                consultantName: consultant.name,
                startAtIso: appt.startAt.toISOString()
              })
            });
            r.sentAt = new Date();
            changed = true;
          }
        }
        if (changed) await appt.save();
      }
    } catch (e) {
      console.error("Reminder worker error:", e.message);
    }
  });

  console.log("✅ Reminder worker started");
}

module.exports = { startReminderWorker };
