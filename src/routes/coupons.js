const express = require("express");
const Coupon = require("../models/Coupon");

const router = express.Router();

router.post("/api/coupons/:code/redeem", async (req, res) => {
  const coupon = await Coupon.findOneAndUpdate(
    {
      code: req.params.code,
      $expr: { $lt: ["$usedCount", "$maxUses"] }
    },
    { $inc: { usedCount: 1 } },
    { new: true, runValidators: true }
  );

  if (!coupon) {
    const exists = await Coupon.exists({ code: req.params.code });

    if (!exists) {
      return res.status(404).json({ message: "Not found" });
    }

    return res.status(400).json({ message: "Usage limit reached" });
  }

  return res.status(200).json({
    message: "Coupon redeemed",
    coupon
  });
});

module.exports = router;
