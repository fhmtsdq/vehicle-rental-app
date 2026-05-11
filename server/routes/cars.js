import { Router } from "express";
import { body, query, validationResult } from "express-validator";
import multer from "multer";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { Car } from "../models/Car.js";
import { Booking } from "../models/Booking.js";
import { authRequired } from "../middleware/auth.js";

const router = Router();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDir = path.join(__dirname, "..", "uploads");

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    fs.mkdirSync(uploadsDir, { recursive: true });
    cb(null, uploadsDir);
  },
  filename: (_req, file, cb) => {
    const extension = path.extname(file.originalname || "").toLowerCase();
    const safeExt = extension || ".jpg";
    cb(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}${safeExt}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype?.startsWith("image/")) return cb(null, true);
    return cb(new Error("Only image uploads are allowed"));
  },
});

function canManageCars(req) {
  return req.userRole === "admin" || req.userRole === "dealer";
}

function canManageSpecificCar(req, car) {
  if (req.userRole === "admin") return true;
  if (req.userRole === "dealer") {
    return car.owner?.toString() === req.userId;
  }
  return false;
}

function parseBoolean(value, fallback = true) {
  if (value === true || value === "true") return true;
  if (value === false || value === "false") return false;
  return fallback;
}

function normalizeCarPayload(req) {
  const payload = { ...req.body };
  if (payload.year !== undefined) payload.year = Number(payload.year);
  if (payload.seats !== undefined) payload.seats = Number(payload.seats);
  if (payload.pricePerDay !== undefined) payload.pricePerDay = Number(payload.pricePerDay);
  payload.available = parseBoolean(payload.available, true);
  if (req.file) {
    payload.imageUrl = `/uploads/${req.file.filename}`;
  }
  return payload;
}

router.get(
  "/",
  query("category").optional().isIn(["economy", "compact", "suv", "luxury", "van"]),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    const filter = {};
    if (req.query.category) filter.category = req.query.category;
    if (req.query.available === "true") filter.available = true;
    if (req.query.available === "false") filter.available = false;
    if (req.query.search) {
      const q = String(req.query.search);
      filter.$or = [
        { make: new RegExp(q, "i") },
        { model: new RegExp(q, "i") },
        { location: new RegExp(q, "i") },
      ];
    }
    const cars = await Car.find(filter).sort({ make: 1, model: 1 });
    res.json(cars);
  }
);

router.get("/mine/list", authRequired, async (req, res) => {
  if (!canManageCars(req)) {
    return res.status(403).json({ message: "Dealer or admin only" });
  }
  const filter = req.userRole === "admin" ? {} : { owner: req.userId };
  const cars = await Car.find(filter).sort({ createdAt: -1 });
  return res.json(cars);
});

router.get("/:id/availability", async (req, res) => {
  const car = await Car.findById(req.params.id).select("_id available");
  if (!car) {
    return res.status(404).json({ message: "Car not found" });
  }
  const from = new Date();
  from.setHours(0, 0, 0, 0);
  const to = new Date(from);
  to.setMonth(to.getMonth() + 6);

  const bookings = await Booking.find({
    car: car._id,
    status: { $ne: "cancelled" },
    endDate: { $gte: from },
    startDate: { $lte: to },
  })
    .select("startDate endDate status")
    .sort({ startDate: 1 });

  return res.json({
    carAvailable: car.available,
    windowStart: from,
    windowEnd: to,
    bookings,
  });
});

router.get("/:id", async (req, res) => {
  const car = await Car.findById(req.params.id);
  if (!car) {
    return res.status(404).json({ message: "Car not found" });
  }
  res.json(car);
});

router.post(
  "/",
  authRequired,
  upload.single("image"),
  body("make").trim().notEmpty(),
  body("model").trim().notEmpty(),
  body("year").isInt({ min: 1990, max: 2035 }),
  body("pricePerDay").isFloat({ min: 0 }),
  async (req, res) => {
    if (!canManageCars(req)) {
      return res.status(403).json({ message: "Dealer or admin only" });
    }
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    const payload = normalizeCarPayload(req);
    if (req.userRole === "dealer") {
      payload.owner = req.userId;
    }
    const car = await Car.create(payload);
    res.status(201).json(car);
  }
);

router.put(
  "/:id",
  authRequired,
  upload.single("image"),
  async (req, res) => {
    if (!canManageCars(req)) {
      return res.status(403).json({ message: "Dealer or admin only" });
    }
    const existing = await Car.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ message: "Car not found" });
    }
    if (!canManageSpecificCar(req, existing)) {
      return res.status(403).json({ message: "You can only edit your own cars" });
    }
    const payload = normalizeCarPayload(req);
    if (req.userRole === "dealer" && "owner" in payload) {
      delete payload.owner;
    }
    const car = await Car.findByIdAndUpdate(req.params.id, payload, { new: true, runValidators: true });
    if (!car) {
      return res.status(404).json({ message: "Car not found" });
    }
    res.json(car);
  }
);

router.delete("/:id", authRequired, async (req, res) => {
  if (!canManageCars(req)) {
    return res.status(403).json({ message: "Dealer or admin only" });
  }
  const car = await Car.findById(req.params.id);
  if (!car) {
    return res.status(404).json({ message: "Car not found" });
  }
  if (!canManageSpecificCar(req, car)) {
    return res.status(403).json({ message: "You can only delete your own cars" });
  }
  await Car.findByIdAndDelete(req.params.id);
  return res.status(204).end();
});

export default router;
