import { Router } from "express";
import { body, validationResult } from "express-validator";
import { Booking } from "../models/Booking.js";
import { Car } from "../models/Car.js";
import { adminOnly, authRequired } from "../middleware/auth.js";

const router = Router();

function daysBetween(start, end) {
  const ms = end.getTime() - start.getTime();
  return Math.ceil(ms / (1000 * 60 * 60 * 24));
}

function processMockPayment(payment, amount) {
  const cleanNumber = String(payment?.cardNumber || "").replace(/\s+/g, "");
  const cardHolder = String(payment?.cardHolder || "").trim();
  const expiry = String(payment?.expiry || "").trim();
  const cvv = String(payment?.cvv || "").trim();

  if (!/^\d{16}$/.test(cleanNumber)) {
    return { ok: false, message: "Mock payment failed: card number must be 16 digits" };
  }
  if (!cardHolder) {
    return { ok: false, message: "Mock payment failed: card holder is required" };
  }
  if (!/^\d{2}\/\d{2}$/.test(expiry)) {
    return { ok: false, message: "Mock payment failed: expiry must be MM/YY" };
  }
  if (!/^\d{3,4}$/.test(cvv)) {
    return { ok: false, message: "Mock payment failed: CVV must be 3-4 digits" };
  }

  return {
    ok: true,
    paymentStatus: "paid",
    paymentReference: `MOCK-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
    paymentMethod: "mock-card",
    cardLast4: cleanNumber.slice(-4),
    chargedAmount: amount,
  };
}

async function hasOverlap(carId, start, end, excludeBookingId) {
  const q = {
    car: carId,
    status: { $ne: "cancelled" },
    startDate: { $lt: end },
    endDate: { $gt: start },
  };
  if (excludeBookingId) {
    q._id = { $ne: excludeBookingId };
  }
  const existing = await Booking.findOne(q);
  return Boolean(existing);
}

router.get("/", authRequired, async (req, res) => {
  const filter = {};
  if (req.userRole === "dealer") {
    const ownedCars = await Car.find({ owner: req.userId }).select("_id");
    const ownedCarIds = ownedCars.map((car) => car._id);
    filter.car = { $in: ownedCarIds };
  } else if (req.userRole !== "admin") {
    filter.user = req.userId;
  }
  const bookings = await Booking.find(filter)
    .populate("car", "make model year pricePerDay imageUrl category")
    .populate("user", "name email")
    .sort({ createdAt: -1 });
  res.json(bookings);
});

router.post(
  "/",
  authRequired,
  body("carId").notEmpty(),
  body("startDate").isISO8601().toDate(),
  body("endDate").isISO8601().toDate(),
  body("payment.cardNumber").notEmpty(),
  body("payment.cardHolder").notEmpty(),
  body("payment.expiry").notEmpty(),
  body("payment.cvv").notEmpty(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    const { carId } = req.body;
    const startDate = new Date(req.body.startDate);
    const endDate = new Date(req.body.endDate);
    if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) {
      return res.status(400).json({ message: "Invalid dates" });
    }
    if (endDate <= startDate) {
      return res.status(400).json({ message: "endDate must be after startDate" });
    }
    const car = await Car.findById(carId);
    if (!car || !car.available) {
      return res.status(400).json({ message: "Car not available" });
    }
    const overlap = await hasOverlap(carId, startDate, endDate);
    if (overlap) {
      return res.status(409).json({ message: "Selected dates overlap an existing booking" });
    }
    const totalDays = daysBetween(startDate, endDate);
    const totalPrice = totalDays * car.pricePerDay;
    const payment = processMockPayment(req.body.payment, totalPrice);
    if (!payment.ok) {
      return res.status(402).json({ message: payment.message });
    }
    const booking = await Booking.create({
      user: req.userId,
      car: carId,
      startDate,
      endDate,
      totalDays,
      totalPrice,
      paymentStatus: payment.paymentStatus,
      paymentMethod: payment.paymentMethod,
      paymentReference: payment.paymentReference,
      cardLast4: payment.cardLast4,
    });
    const populated = await booking.populate([
      { path: "car", select: "make model year pricePerDay imageUrl category" },
      { path: "user", select: "name email" },
    ]);
    res.status(201).json(populated);
  }
);

router.patch("/:id/location", authRequired, body("lat").isFloat({ min: -90, max: 90 }), body("lng").isFloat({ min: -180, max: 180 }), async (req, res) => {
  const booking = await Booking.findById(req.params.id).populate("car", "owner");
  if (!booking) {
    return res.status(404).json({ message: "Booking not found" });
  }
  if (booking.user.toString() !== req.userId && req.userRole !== "admin") {
    return res.status(403).json({ message: "Only the booking user can share live location" });
  }
  if (booking.status === "cancelled") {
    return res.status(400).json({ message: "Cannot track a cancelled booking" });
  }
  booking.trackingConsent = true;
  booking.lastLocation = {
    lat: Number(req.body.lat),
    lng: Number(req.body.lng),
    accuracy: req.body.accuracy !== undefined ? Number(req.body.accuracy) : undefined,
    updatedAt: new Date(),
  };
  await booking.save();
  return res.json({
    ok: true,
    bookingId: booking._id,
    lastLocation: booking.lastLocation,
  });
});

router.patch(
  "/:id/cancel",
  authRequired,
  async (req, res) => {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }
    let canCancel = req.userRole === "admin" || booking.user.toString() === req.userId;
    if (!canCancel && req.userRole === "dealer") {
      const car = await Car.findById(booking.car).select("owner");
      if (car && car.owner?.toString() === req.userId) {
        canCancel = true;
      }
    }
    if (!canCancel) {
      return res.status(403).json({ message: "Forbidden" });
    }
    booking.status = "cancelled";
    await booking.save();
    res.json(booking);
  }
);

router.get("/:id/location", authRequired, async (req, res) => {
  const booking = await Booking.findById(req.params.id).populate("car", "owner");
  if (!booking) {
    return res.status(404).json({ message: "Booking not found" });
  }
  const isBookingUser = booking.user.toString() === req.userId;
  const isDealerOwner = req.userRole === "dealer" && booking.car?.owner?.toString() === req.userId;
  const allowed = req.userRole === "admin" || isBookingUser || isDealerOwner;
  if (!allowed) {
    return res.status(403).json({ message: "Forbidden" });
  }
  return res.json({
    trackingConsent: booking.trackingConsent,
    lastLocation: booking.lastLocation || null,
  });
});

router.delete("/:id", authRequired, adminOnly, async (req, res) => {
  const booking = await Booking.findByIdAndDelete(req.params.id);
  if (!booking) {
    return res.status(404).json({ message: "Booking not found" });
  }
  res.status(204).end();
});

export default router;
