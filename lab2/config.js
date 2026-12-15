require("dotenv").config({ path: require("node:path").join(__dirname, ".env") });

module.exports = {
  lab2: process.env.APP_STAGE === "lab2",
  port: Number(process.env.PORT || 8081),
  dbName: process.env.DB_NAME || (process.env.APP_STAGE === "lab2" ? "photo_lab2" : "photo_final"),
};
