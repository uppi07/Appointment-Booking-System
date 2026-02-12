function bookingConfirmation({ customerName, consultantName, startAtIso, appUrl }) {
  return `
  <div style="font-family: Inter, Arial, sans-serif; line-height:1.5">
    <h2>✅ Appointment Confirmed</h2>
    <p>Hi ${customerName},</p>
    <p>Your appointment with <b>${consultantName}</b> is confirmed.</p>
    <p><b>Time:</b> ${new Date(startAtIso).toLocaleString()}</p>
    <p style="margin-top:16px">
      You can manage your appointment here:
      <a href="${appUrl}/me">Manage Appointment</a>
    </p>
    <hr/>
    <p style="color:#6b7280;font-size:12px">This is an automated message.</p>
  </div>
  `;
}

function reminderEmail({ customerName, consultantName, startAtIso }) {
  return `
  <div style="font-family: Inter, Arial, sans-serif; line-height:1.5">
    <h2>⏰ Appointment Reminder</h2>
    <p>Hi ${customerName},</p>
    <p>This is a reminder for your appointment with <b>${consultantName}</b>.</p>
    <p><b>Time:</b> ${new Date(startAtIso).toLocaleString()}</p>
    <hr/>
    <p style="color:#6b7280;font-size:12px">This is an automated reminder.</p>
  </div>
  `;
}

function cancellationEmail({ customerName, consultantName, startAtIso }) {
  return `
  <div style="font-family: Inter, Arial, sans-serif; line-height:1.5">
    <h2>❌ Appointment Cancelled</h2>
    <p>Hi ${customerName},</p>
    <p>Your appointment with <b>${consultantName}</b> at ${new Date(startAtIso).toLocaleString()} has been cancelled.</p>
    <hr/>
    <p style="color:#6b7280;font-size:12px">This is an automated message.</p>
  </div>
  `;
}

module.exports = { bookingConfirmation, reminderEmail, cancellationEmail };
