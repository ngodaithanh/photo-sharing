const mongoose = require("mongoose");
const { lab2 } = require("../config");

const userSchema = new mongoose.Schema({
  first_name: { type: String },
  last_name: { type: String },
  location: { type: String },
  description: { type: String },
  occupation: { type: String },
});

if (!lab2) {
  userSchema.add({
    login_name: { type: String, unique: true, sparse: true },
    password: { type: String, select: false },
  });
}

module.exports = mongoose.model.Users || mongoose.model("Users", userSchema);
