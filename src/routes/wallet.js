const express = require("express");
const mongoose = require("mongoose");
const Wallet = require("../models/Wallet");
const Transaction = require("../models/Transaction");

const router = express.Router();

router.post("/api/wallet/transfer", async (req, res) => {
  const idempotencyKey = req.header("Idempotency-Key");
  const fromUserId = req.user?.userId;
  const { toUserId, amount } = req.body;

  if (!fromUserId) {
    return res.status(401).json({ message: "x-user-id header is required" });
  }

  if (!idempotencyKey) {
    return res.status(400).json({ message: "Idempotency-Key header is required" });
  }

  if (!toUserId || !Number.isFinite(amount) || amount <= 0) {
    return res.status(400).json({ message: "Invalid transfer" });
  }

  const existing = await Transaction.findOne({ idempotencyKey });
  if (existing) {
    return res.status(existing.status === "success" ? 200 : 400).json(existing);
  }

  const session = await mongoose.startSession();

  try {
    let result;

    await session.withTransaction(async () => {
      if (fromUserId === toUserId) {
        throw new Error("Cannot transfer to the same wallet");
      }

      const sender = await Wallet.findOne({ userId: fromUserId }).session(session);
      const recipient = await Wallet.findOne({ userId: toUserId }).session(session);

      if (!sender) {
        throw new Error("Sender wallet not found");
      }

      if (!recipient) {
        throw new Error("Recipient wallet not found");
      }

      if (sender.balance < amount) {
        throw new Error("Insufficient balance");
      }

      await Wallet.updateOne(
        { userId: fromUserId },
        { $inc: { balance: -amount } },
        { session }
      );

      await Wallet.updateOne(
        { userId: toUserId },
        { $inc: { balance: amount } },
        { session }
      );

      [result] = await Transaction.create(
        [{
          from: fromUserId,
          to: toUserId,
          amount,
          status: "success",
          idempotencyKey
        }],
        { session }
      );
    });

    return res.status(200).json(result);
  } catch (error) {
    if (error?.code === 11000) {
      const duplicate = await Transaction.findOne({ idempotencyKey });
      if (duplicate) {
        return res.status(duplicate.status === "success" ? 200 : 400).json(duplicate);
      }
    }

    await Transaction.updateOne(
      { idempotencyKey },
      {
        $setOnInsert: {
          from: fromUserId,
          to: toUserId,
          amount,
          status: "failed",
          idempotencyKey
        }
      },
      { upsert: true }
    );

    return res.status(400).json({ message: error.message });
  } finally {
    await session.endSession();
  }
});

module.exports = router;
