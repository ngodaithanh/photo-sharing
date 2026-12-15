const mongoose = require("mongoose");
const { dbName } = require("../config");

module.exports = async function dbConnect() {
  if (!process.env.DB_URL) throw new Error("Set DB_URL in lab2/.env");
  await mongoose.connect(process.env.DB_URL, { dbName, serverSelectionTimeoutMS: 10000 });
};
