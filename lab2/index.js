const express = require("express");
const session = require("express-session");
const path = require("node:path");
const { existsSync } = require("node:fs");
const { lab2, port } = require("./config");
const dbConnect = require("./db/dbConnect");
const User = require("./db/userModel");
const { verifyPassword } = require("./passwords");
const { router: userRoutes, register, sidebarFields } = require("./routes/UserRouter");
const { router: photoRoutes, writeRoutes, imageDir } = require("./routes/PhotoRouter");

const app = express();
const build = path.resolve(__dirname, "../frontend/build");
const cookieName = "photos.sid";
const secure = process.env.SECURE_COOKIE === "true";
app.disable("x-powered-by");
app.use(express.json());

const api = express.Router();
if (lab2) {
  api.get("/admin/session", (req, res) => res.json({ lab2: true }));
} else {
  if (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32) {
    throw new Error("Set SESSION_SECRET to at least 32 characters in lab2/.env");
  }
  const sessions = session({
    name: cookieName, secret: process.env.SESSION_SECRET, resave: false, saveUninitialized: false,
    proxy: secure, cookie: { httpOnly: true, sameSite: "lax", secure, maxAge: 86400000 },
  });
  api.use(sessions);
  api.post("/admin/login", async (req, res, next) => {
    const { login_name, password } = req.body || {};
    if (typeof login_name !== "string" || typeof password !== "string") {
      return res.status(400).send("Enter your login name and password.");
    }
    const account = await User.findOne({ login_name: login_name.trim() }).select(`${sidebarFields} +password`).lean();
    if (!account || !(await verifyPassword(password, account.password))) {
      return res.status(400).send("Incorrect login name or password.");
    }
    req.session.regenerate((err) => {
      if (err) return next(err);
      const { _id, first_name, last_name } = account;
      req.session.user = { _id: String(_id), first_name, last_name };
      req.session.save((error) => error ? next(error) : res.json(req.session.user));
    });
  });
  api.post("/admin/logout", (req, res, next) => {
    if (!req.session.user) return res.status(400).send("You are already logged out.");
    req.session.destroy((error) => {
      if (error) return next(error);
      res.clearCookie(cookieName, { httpOnly: true, sameSite: "lax", secure });
      res.sendStatus(204);
    });
  });
  api.post("/user", register);
  api.use((req, res, next) => {
    res.set("Cache-Control", "private, no-store");
    if (!req.session.user) return res.status(401).send("Please Login.");
    next();
  });
  api.get("/admin/session", (req, res) => res.json(req.session.user));
  api.use(writeRoutes());
}

api.use("/user", userRoutes);
api.use(photoRoutes);
api.use("/images", express.static(imageDir));
app.use("/api", api, (req, res) => res.status(404).send("API route not found."));
const apiPaths = /^\/(?:user|photosOfUser|commentsByUser|commentsOfPhoto|admin|images|photos\/new)(?:\/|$)/;
app.use((req, res, next) => {
  if (!apiPaths.test(req.path)) return next();
  api(req, res, (error) => {
    if (error) return next(error);
    res.status(404).send("API route not found.");
  });
});
app.use(express.static(build));
app.get("/{*path}", (req, res, next) => {
  const index = path.join(build, "index.html");
  if (!existsSync(index)) return res.status(503).send("Build the frontend with npm run build.");
  res.sendFile(index, next);
});
app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  if (error.code === "LIMIT_FILE_SIZE" || error.status === 413) return res.status(400).send("Upload limit is 10 MB.");
  if (error.name === "MulterError" || error.status === 400) return res.status(400).send("Invalid request body.");
  console.error(error);
  res.status(500).send("The server could not complete the request.");
});

async function start() {
  await dbConnect();
  await User.init();
  app.listen(port, "0.0.0.0", () => console.log(`Photo app on port ${port} (${lab2 ? "Lab 2" : "Final Project"})`));
}

start().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
