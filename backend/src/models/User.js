const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema(
  {
    role: { type: String, enum: ["customer", "consultant"], required: true },
    name: { type: String, required: true },
    email: { type: String, required: true, lowercase: true, trim: true, unique: true },
    passwordHash: { type: String, required: true },
    timezone: { type: String, default: "America/New_York" }
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", UserSchema);
