require("dotenv").config();
const mongoose  = require("mongoose");
const bcrypt    = require("bcryptjs");
const User      = require("./models/User");
const Election  = require("./models/Election");
const Candidate = require("./models/Candidate");
const Vote      = require("./models/Vote");

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("✅ Connected to MongoDB");

    // Clear all data
    await Promise.all([
      User.deleteMany({}),
      Election.deleteMany({}),
      Candidate.deleteMany({}),
      Vote.deleteMany({}),
    ]);
    console.log("🗑️  Cleared existing data");

    // Create admin
    const admin = await User.create({
      name: "Election Admin", email: "admin@univote.com",
      password: "Admin@123", studentId: "ADMIN001",
      department: "Computer Science", year: 1,
      role: "admin", isApproved: "approved",
    });

    // Create approved voters
    const hash = await bcrypt.hash("Test@123", 12);
    await User.insertMany([
      { name: "Arjun Mehta",   email: "arjun@college.edu",  password: hash, studentId: "CS2022001", department: "Computer Science",     year: 3, isApproved: "approved" },
      { name: "Priya Sharma",  email: "priya@college.edu",  password: hash, studentId: "EC2022002", department: "Electronics",          year: 4, isApproved: "approved" },
      { name: "Rahul Desai",   email: "rahul@college.edu",  password: hash, studentId: "ME2022003", department: "Mechanical",           year: 3, isApproved: "approved" },
      { name: "Sneha Patel",   email: "sneha@college.edu",  password: hash, studentId: "IT2022004", department: "Information Technology",year: 2, isApproved: "approved" },
      { name: "Dev Kumar",     email: "dev@college.edu",    password: hash, studentId: "CS2023005", department: "Computer Science",     year: 1, isApproved: "pending"  },
    ]);

    // Create election (active)
    const election = await Election.create({
      title: "Student Council Election 2025",
      description: "Annual student council election for electing the President, Vice President, and Secretary.",
      startTime: new Date(Date.now() - 60 * 60 * 1000),   // started 1 hour ago
      endTime:   new Date(Date.now() + 48 * 60 * 60 * 1000), // ends in 48 hours
      status: "active",
      createdBy: admin._id,
    });

    // Create candidates
    await Candidate.insertMany([
      { name: "Arjun Mehta",  position: "President",      department: "Computer Science",      year: 3, studentId: "CS2022001", symbol: "🌟", manifesto: "I will fight for better labs, faster internet on campus, and stronger industry connections for all students.", election: election._id },
      { name: "Priya Sharma", position: "President",      department: "Electronics",           year: 4, studentId: "EC2022002", symbol: "🌸", manifesto: "Mental health support, gender equality, and a transparent student council are my three core promises.", election: election._id },
      { name: "Rahul Desai",  position: "Vice President", department: "Mechanical",            year: 3, studentId: "ME2022003", symbol: "⚡", manifesto: "Better sports facilities, inter-department fests, and improved hostel conditions are what I stand for.", election: election._id },
      { name: "Sneha Patel",  position: "Secretary",      department: "Information Technology",year: 2, studentId: "IT2022004", symbol: "💎", manifesto: "Digital notice boards, online grievance portal, and monthly open council meetings — my agenda for change.", election: election._id },
    ]);

    console.log("\n✅ Seed completed!");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("🔑 Admin  → admin@univote.com  / Admin@123");
    console.log("🎓 Voters → arjun@college.edu  / Test@123  (approved)");
    console.log("           priya@college.edu  / Test@123  (approved)");
    console.log("           rahul@college.edu  / Test@123  (approved)");
    console.log("           sneha@college.edu  / Test@123  (approved)");
    console.log("           dev@college.edu    / Test@123  (pending)");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");
    process.exit(0);
  } catch (err) {
    console.error("❌ Seed failed:", err.message);
    process.exit(1);
  }
};

seed();
