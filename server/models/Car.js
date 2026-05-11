import mongoose from "mongoose";

const carSchema = new mongoose.Schema(
  {
    make: { type: String, required: true, trim: true },
    model: { type: String, required: true, trim: true },
    year: { type: Number, required: true, min: 1990, max: 2035 },
    category: {
      type: String,
      enum: ["economy", "compact", "suv", "luxury", "van"],
      default: "economy",
    },
    transmission: { type: String, enum: ["automatic", "manual"], default: "automatic" },
    fuel: { type: String, enum: ["gas", "electric", "hybrid"], default: "gas" },
    seats: { type: Number, default: 5, min: 2, max: 15 },
    pricePerDay: { type: Number, required: true, min: 0 },
    imageUrl: { type: String, default: "" },
    description: { type: String, default: "" },
    available: { type: Boolean, default: true },
    location: { type: String, default: "Main lot" },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

export const Car = mongoose.model("Car", carSchema);
