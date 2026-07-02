// Run with: node seed/seedAdmin.js
require("dotenv").config();
const mongoose = require("mongoose");
const User = require("../models/User");

const seedAdmin = async () => {
  await mongoose.connect(process.env.MONGO_URI);

  const existing = await User.findOne({ email: "admin@complaints.com" });
  if (existing) {
    console.log("Admin already exists.");
    process.exit(0);
  }

  await User.create({
    name: "System Admin",
    email: "admin@complaints.com",
    password: "Admin@123",
    role: "ADMIN",
  });

  console.log("Admin user created: admin@complaints.com / Admin@123");
  process.exit(0);
};

seedAdmin().catch((err) => {
  console.error(err);
  process.exit(1);
});
