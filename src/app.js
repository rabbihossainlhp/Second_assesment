const express = require("express");
const walletRouter = require("./routes/wallet");
const couponRouter = require("./routes/coupons");

const app = express();

app.use(express.json());

app.use((req, _res, next) => {
  const userId = req.header("x-user-id");
  if (userId) {
    req.user = { userId };
  }
  next();
});

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use(walletRouter);
app.use(couponRouter);

app.use((error, _req, res, _next) => {
  if (error instanceof SyntaxError && "body" in error) {
    return res.status(400).json({ message: "Invalid JSON body" });
  }

  console.error(error);
  res.status(500).json({ message: "Internal server error" });
});

module.exports = app;
