const router = require("express").Router();
const mongoose = require("mongoose");
const User = require("../db/userModel");
const Photo = require("../db/photoModel");
const { hashPassword } = require("../passwords");

const sidebarFields = "_id first_name last_name";
const profileFields = `${sidebarFields} location description occupation`;
const clean = (value) => typeof value === "string" ? value.trim() : "";

async function register(req, res) {
  const body = req.body || {};
  const login_name = clean(body.login_name);
  const first_name = clean(body.first_name);
  const last_name = clean(body.last_name);
  if (!login_name) return res.status(400).send("Login name is required.");
  if (!first_name) return res.status(400).send("First name is required.");
  if (!last_name) return res.status(400).send("Last name is required.");
  if (!clean(body.password)) return res.status(400).send("Password is required.");
  if (await User.exists({ login_name })) return res.status(400).send("Login name already exists.");
  try {
    const user = await User.create({
      login_name, first_name, last_name,
      password: await hashPassword(body.password),
      location: clean(body.location),
      description: clean(body.description),
      occupation: clean(body.occupation),
    });
    return res.status(201).json({ _id: user._id, login_name, first_name, last_name });
  } catch (error) {
    if (error.code === 11000) return res.status(400).send("Login name already exists.");
    throw error;
  }
}

async function requireUser(req, res, next) {
  const { id } = req.params;
  if (!mongoose.isObjectIdOrHexString(id) || !(req.viewedUser = await User.findById(id).select(profileFields).lean())) {
    return res.status(400).send("The supplied ID does not identify a user.");
  }
  next();
}

router.get("/list", async (req, res) => {
  res.json(await User.find().select(sidebarFields).sort({ first_name: 1, last_name: 1 }).lean());
});

router.get("/counts", async (req, res) => {
  const [photos, comments] = await Promise.all([
    Photo.aggregate([{ $group: { _id: "$user_id", count: { $sum: 1 } } }]),
    Photo.aggregate([
      { $unwind: "$comments" },
      { $group: { _id: "$comments.user_id", count: { $sum: 1 } } },
    ]),
  ]);
  res.json({
    photos: Object.fromEntries(photos.map(({ _id, count }) => [String(_id), count])),
    comments: Object.fromEntries(comments.map(({ _id, count }) => [String(_id), count])),
  });
});

router.get("/:id", requireUser, (req, res) => res.json(req.viewedUser));

module.exports = { router, register, requireUser, sidebarFields };
