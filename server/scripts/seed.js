import "dotenv/config";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { User } from "../models/User.js";
import { Car } from "../models/Car.js";

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error("Set MONGODB_URI in server/.env");
  process.exit(1);
}

const sampleCars = [
  {
    make: "Toyota",
    model: "Corolla",
    year: 2023,
    category: "economy",
    transmission: "automatic",
    fuel: "gas",
    seats: 5,
    pricePerDay: 45,
    location: "Downtown",
    description: "Reliable daily driver with great fuel economy.",
    imageUrl: "https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?w=800&q=80",
  },
  {
    make: "Honda",
    model: "CR-V",
    year: 2024,
    category: "suv",
    transmission: "automatic",
    fuel: "hybrid",
    seats: 5,
    pricePerDay: 72,
    location: "Airport",
    description: "Spacious hybrid SUV for family trips.",
    imageUrl: "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=800&q=80",
  },
  {
    make: "Tesla",
    model: "Model 3",
    year: 2024,
    category: "compact",
    transmission: "automatic",
    fuel: "electric",
    seats: 5,
    pricePerDay: 89,
    location: "Downtown",
    description: "Long-range EV with premium tech.",
    imageUrl: "https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=800&q=80",
  },
  {
    make: "Mercedes-Benz",
    model: "E-Class",
    year: 2023,
    category: "luxury",
    transmission: "automatic",
    fuel: "gas",
    seats: 5,
    pricePerDay: 125,
    location: "Airport",
    description: "Executive sedan with refined comfort.",
    imageUrl: "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=800&q=80",
  },
  {
    make: "Chrysler",
    model: "Pacifica",
    year: 2022,
    category: "van",
    transmission: "automatic",
    fuel: "hybrid",
    seats: 7,
    pricePerDay: 95,
    location: "Main lot",
    description: "Minivan ideal for groups and luggage.",
    imageUrl: "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=800&q=80",
  },
];

async function run() {
  await mongoose.connect(uri);
  await Car.deleteMany({});
  await User.deleteMany({ email: { $in: ["admin@example.com", "demo@example.com"] } });

  const passwordHash = await bcrypt.hash("password123", 10);
  const admin = await User.create({
    name: "Admin User",
    email: "admin@example.com",
    passwordHash,
    role: "admin",
  });
  const demo = await User.create({
    name: "Demo Renter",
    email: "demo@example.com",
    passwordHash,
    role: "user",
  });

  await Car.insertMany(sampleCars);

  console.log("Seed complete.");
  console.log("Admin:", admin.email, "/ password123");
  console.log("Demo:", demo.email, "/ password123");
  await mongoose.disconnect();
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
