import express from "express";
import multer from "multer";
import fs from "fs";
import path from "path";
import { PrismaClient } from "@prisma/client";
import { authenticate } from "./middleware.js";
import dotenv from "dotenv";

dotenv.config();
const prisma = new PrismaClient();
const router = express.Router();

const uploadDir = process.env.UPLOAD_DIR || "./uploads";
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);

const storage = multer.diskStorage({
  destination: (_, __, cb) => cb(null, uploadDir),
  filename: (_, file, cb) => cb(null, Date.now() + "-" + file.originalname),
});

const upload = multer({ storage });

// Upload file
router.post("/upload", authenticate, upload.single("file"), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "No file uploaded" });
  }

  const { filename, path: filepath, mimetype, size } = req.file;

  const file = await prisma.file.create({
    data: {
      filename,
      path: filepath,
      mimetype,
      size,
      ownerId: req.user.id,
    },
  });

  res.json({ message: "File uploaded", file });
});


// List files
router.get("/", authenticate, async (req, res) => {
  const files = await prisma.file.findMany({ where: { ownerId: req.user.id } });
  res.json(files);
});

// Download file
router.get("/download/:id", authenticate, async (req, res) => {
  const file = await prisma.file.findUnique({ where: { id: parseInt(req.params.id) } });
  if (!file || file.ownerId !== req.user.id) return res.status(403).json({ error: "Access denied" });

  res.download(file.path, file.filename);
});

// Delete file
router.delete("/:id", authenticate, async (req, res) => {
  const file = await prisma.file.findUnique({ where: { id: parseInt(req.params.id) } });
  if (!file || file.ownerId !== req.user.id) return res.status(403).json({ error: "Access denied" });

  fs.unlinkSync(file.path);
  await prisma.file.delete({ where: { id: file.id } });
  res.json({ message: "File deleted" });
});

// Make file public/private
router.patch("/:id/share", authenticate, async (req, res) => {
  const file = await prisma.file.findUnique({ where: { id: parseInt(req.params.id) } });
  if (!file || file.ownerId !== req.user.id) return res.status(403).json({ error: "Access denied" });

  const updated = await prisma.file.update({
    where: { id: file.id },
    data: { isPublic: !file.isPublic },
  });

  res.json({ message: `File is now ${updated.isPublic ? "public" : "private"}`, file: updated });
});

// Public file access
router.get("/public/:id", async (req, res) => {
  const file = await prisma.file.findUnique({ where: { id: parseInt(req.params.id) } });
  if (!file || !file.isPublic) return res.status(404).json({ error: "File not found or private" });

  res.download(file.path, file.filename);
});

export default router;
