require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../src/models/User");
const Availability = require("../src/models/Availability");

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI missing in env");
  await mongoose.connect(uri);
  console.log("Connected to DB");

  const passwordPlain = "DemoPass123!";
  const passwordHash = await bcrypt.hash(passwordPlain, 10);

  // Realistic consultant names/emails
  const consultants = [
    { name: "Dr. Emily Carter", email: "emily.carter@healthpro.com", timezone: "America/New_York" },
    { name: "Dr. Michael Nguyen", email: "michael.nguyen@healthpro.com", timezone: "America/Chicago" },
    { name: "Dr. Sofia Martinez", email: "sofia.martinez@healthpro.com", timezone: "America/Denver" },
    { name: "Dr. Daniel Kim", email: "daniel.kim@healthpro.com", timezone: "America/Los_Angeles" },
    { name: "Attorney Olivia Brooks", email: "olivia.brooks@lawwise.com", timezone: "America/New_York" },
    { name: "Attorney Ethan Ward", email: "ethan.ward@lawwise.com", timezone: "America/Chicago" },
    { name: "Coach Priya Patel", email: "priya.patel@peakcoach.com", timezone: "America/New_York" },
    { name: "Coach Lucas Chen", email: "lucas.chen@peakcoach.com", timezone: "America/Los_Angeles" },
    { name: "Therapist Emma Ford", email: "emma.ford@calmcare.com", timezone: "America/New_York" },
    { name: "Therapist Oliver Hunt", email: "oliver.hunt@calmcare.com", timezone: "America/Denver" },
    { name: "Consultant Grace Liu", email: "grace.liu@insightadvisors.com", timezone: "America/Chicago" },
    { name: "Consultant James Stone", email: "james.stone@insightadvisors.com", timezone: "America/New_York" },
    { name: "Designer Chloe Park", email: "chloe.park@northstudio.com", timezone: "America/Los_Angeles" },
    { name: "Designer Mason Lee", email: "mason.lee@northstudio.com", timezone: "America/Chicago" },
    { name: "Physio Aria Singh", email: "aria.singh@movebetter.com", timezone: "America/New_York" },
    { name: "Physio Henry Diaz", email: "henry.diaz@movebetter.com", timezone: "America/Denver" },
    { name: "Advisor Zoe Turner", email: "zoe.turner@claritygroup.com", timezone: "America/New_York" },
    { name: "Advisor Jack Rivera", email: "jack.rivera@claritygroup.com", timezone: "America/Chicago" },
    { name: "Counselor Lily Cox", email: "lily.cox@mindpath.com", timezone: "America/New_York" },
    { name: "Counselor Aiden Shaw", email: "aiden.shaw@mindpath.com", timezone: "America/Los_Angeles" },
    { name: "Mentor Nora Wells", email: "nora.wells@careercompass.com", timezone: "America/New_York" },
    { name: "Mentor Leo Grant", email: "leo.grant@careercompass.com", timezone: "America/Denver" },
    { name: "Strategist Isla Boyd", email: "isla.boyd@gridstrategy.com", timezone: "America/Chicago" },
    { name: "Strategist Cole Myers", email: "cole.myers@gridstrategy.com", timezone: "America/New_York" },
    { name: "Trainer Ruby Moss", email: "ruby.moss@fitforge.com", timezone: "America/Los_Angeles" },
    { name: "Trainer Owen Blake", email: "owen.blake@fitforge.com", timezone: "America/Chicago" },
    { name: "Advisor Ava Patel", email: "ava.patel@northadvice.com", timezone: "America/New_York" },
    { name: "Coach Eli Brooks", email: "eli.brooks@momentumcoach.com", timezone: "America/Denver" },
    { name: "Consultant Maya Reed", email: "maya.reed@clearlineconsulting.com", timezone: "America/New_York" },
    { name: "Consultant Ryan Fox", email: "ryan.fox@clearlineconsulting.com", timezone: "America/Chicago" }
  ];

  let created = 0;
  for (const c of consultants) {
    const existing = await User.findOne({ email: c.email.toLowerCase() });
    if (existing) {
      console.log(`Skip existing: ${c.email}`);
      continue;
    }
    const user = await User.create({
      role: "consultant",
      name: c.name,
      email: c.email.toLowerCase(),
      passwordHash,
      timezone: c.timezone
    });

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
    created += 1;
    console.log(`Created consultant: ${c.name} (${c.email}) | password: ${passwordPlain}`);
  }

  console.log(`Seeding complete. Created ${created} consultants. Default password: ${passwordPlain}`);
  await mongoose.disconnect();
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
