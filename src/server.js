require("dotenv").config();

const mongoose = require("mongoose");
const app = require("./app");
const Wallet = require("./models/Wallet");
const Transaction = require("./models/Transaction");
const Coupon = require("./models/Coupon");

const port = Number(process.env.PORT) || 3000;
const mongoUri =
  process.env.MONGODB_URI ||
  "mongodb://127.0.0.1:27017/wallet-api";

async function start() {
  await mongoose.connect(mongoUri);
  await Promise.all([
    Wallet.init(),
    Transaction.init(),
    Coupon.init()
  ]);
  console.log(`Connected to MongoDB database: ${mongoose.connection.name}`);
  app.listen(port, () => {
    console.log(`Server listening on http://localhost:${port}`);
  });
}

start().catch((error) => {
  console.error("Failed to start server:", error);
  process.exit(1);
});
