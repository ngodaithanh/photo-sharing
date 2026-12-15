const express = require("express");
const mongoose = require("mongoose");
const multer = require("multer");
const { randomUUID } = require("node:crypto");
const { writeFile, unlink } = require("node:fs/promises");
const path = require("node:path");
const Photo = require("../db/photoModel");
const User = require("../db/userModel");
const { requireUser, sidebarFields } = require("./UserRouter");

const router = express.Router();
const photoFields = "_id user_id comments file_name date_time";
const imageDir = path.join(__dirname, "../images");
const maxUpload = 10 * 1024 * 1024;
const upload = multer({ limits: { fileSize: maxUpload, files: 1 } }).any();
const rawImage = express.raw({ type: ["image/*", "application/octet-stream"], limit: maxUpload });

router.get("/photosOfUser/:id", requireUser, async (req, res) => {
  const photos = await Photo.find({ user_id: req.viewedUser._id }).select(photoFields).sort({ date_time: -1, _id: 1 }).lean();
  const authorIds = [...new Set(photos.flatMap((photo) => (photo.comments || []).map(({ user_id }) => String(user_id))))];
  const authors = await User.find({ _id: { $in: authorIds } }).select(sidebarFields).lean();
  const authorById = new Map(authors.map((author) => [String(author._id), author]));
  res.json(photos.map((photo) => ({
    ...photo,
    comments: (photo.comments || []).map(({ _id, comment, date_time, user_id }) => ({
      _id, comment, date_time, user: authorById.get(String(user_id)) || null,
    })),
  })));
});

router.get("/commentsByUser/:id", requireUser, async (req, res) => {
  const userId = String(req.viewedUser._id);
  const photos = await Photo.find({ "comments.user_id": req.viewedUser._id }).select(photoFields).lean();
  const comments = photos.flatMap(({ _id: photo_id, user_id, file_name, comments }) =>
    comments.filter((entry) => String(entry.user_id) === userId)
      .map(({ _id, comment, date_time }) => ({ _id, comment, date_time, photo_id, user_id, file_name })));
  res.json(comments.sort((a, b) => b.date_time - a.date_time));
});

function writeRoutes() {
  const writes = express.Router();
  writes.post("/commentsOfPhoto/:photo_id", async (req, res) => {
    const text = req.body?.comment;
    if (typeof text !== "string" || !text.trim()) return res.status(400).send("Comment cannot be empty.");
    if (!mongoose.isObjectIdOrHexString(req.params.photo_id)) return res.status(400).send("Invalid photo ID.");
    const entry = { _id: new mongoose.Types.ObjectId(), comment: text.trim(), date_time: new Date(), user_id: req.session.user._id };
    const result = await Photo.updateOne({ _id: req.params.photo_id }, { $push: { comments: entry } });
    if (!result.matchedCount) return res.status(400).send("Photo does not exist.");
    const { _id, comment, date_time } = entry;
    res.status(201).json({ _id, comment, date_time, user: req.session.user });
  });

  writes.post("/photos/new", upload, rawImage, async (req, res) => {
    const bytes = req.files?.[0]?.buffer || req.body;
    if (!Buffer.isBuffer(bytes) || !bytes.length) return res.status(400).send("Choose an image to upload.");
    let ext;
    if (bytes.subarray(0, 3).equals(Buffer.from([255, 216, 255]))) ext = "jpg";
    if (bytes.subarray(0, 8).equals(Buffer.from("89504e470d0a1a0a", "hex"))) ext = "png";
    if (bytes.subarray(0, 4).toString() === "RIFF" && bytes.subarray(8, 12).toString() === "WEBP") ext = "webp";
    if (!ext) return res.status(400).send("Use a JPEG, PNG or WebP image.");
    const file_name = `${randomUUID()}.${ext}`;
    const target = path.join(imageDir, file_name);
    await writeFile(target, bytes, { flag: "wx" });
    let photo;
    try {
      photo = await Photo.create({ file_name, user_id: req.session.user._id });
    } catch (error) {
      await unlink(target).catch(console.error);
      throw error;
    }
    res.status(201).json({ _id: photo._id, user_id: photo.user_id, file_name, date_time: photo.date_time, comments: [] });
  });
  return writes;
}

module.exports = { router, writeRoutes, imageDir };
