import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    car: { type: mongoose.Schema.Types.ObjectId, ref: "Car", required: true },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    totalDays: { type: Number, required: true, min: 1 },
    totalPrice: { type: Number, required: true, min: 0 },
    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "failed", "refunded"],
      default: "paid",
    },
    paymentMethod: { type: String, default: "mock-card" },
    paymentReference: { type: String, default: "" },
    cardLast4: { type: String, default: "" },
    trackingConsent: { type: Boolean, default: false },
    lastLocation: {
      lat: { type: Number },
      lng: { type: Number },
      accuracy: { type: Number },
      updatedAt: { type: Date },
    },
    status: {
      type: String,
      enum: ["pending", "confirmed", "cancelled", "completed"],
      default: "confirmed",
    },
  },
  { timestamps: true }
);

bookingSchema.index({ car: 1, startDate: 1, endDate: 1 });

export const Booking = mongoose.model("Booking", bookingSchema);
