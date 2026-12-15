const mongoose = require("mongoose");
const dbConnect = require("./dbConnect");
const { lab2, dbName } = require("../config");
const { hashPassword } = require("../passwords");
const models = require("../modelData/models");
const User = require("./userModel");
const Photo = require("./photoModel");
const SchemaInfo = require("./schemaInfo");

async function load() {
  await dbConnect();
  await User.init();
  const existing = await Promise.all([User.exists({}), Photo.exists({}), SchemaInfo.exists({})]);
  if (existing.some(Boolean) && !process.argv.includes("--reset")) {
    throw new Error(`Database ${dbName} already contains data. --reset deletes users, photos and comments.`);
  }
  await Promise.all([User.deleteMany({}), Photo.deleteMany({}), SchemaInfo.deleteMany({})]);
  const users = models.userListModel();
  const ids = new Map();
  const demoPassword = process.env.DEMO_PASSWORD || "PhotoDemo2026!";
  for (const user of users) {
    const { first_name, last_name, location, description, occupation } = user;
    const credentials = lab2 ? {} : {
      login_name: first_name.toLowerCase(),
      password: await hashPassword(demoPassword),
    };
    const saved = await User.create({ first_name, last_name, location, description, occupation, ...credentials });
    ids.set(user._id, saved._id);
  }
  const photos = users.flatMap((user) => models.photoOfUserModel(user._id));
  await Photo.insertMany(photos.map(({ file_name, user_id, date_time, comments }) => ({
    file_name, user_id: ids.get(user_id), date_time,
    comments: (comments || []).map(({ comment, date_time, user }) => ({
      comment, date_time, user_id: ids.get(user._id),
    })),
  })));
  await SchemaInfo.create({ version: lab2 ? "1.0" : "2.0" });
  console.log(`Loaded ${users.length} users and ${photos.length} photos into ${dbName}.`);
}

load().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
}).finally(() => mongoose.disconnect());
