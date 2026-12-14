const test = require("node:test");
const assert = require("node:assert/strict");
const Wallet = require("../src/models/Wallet");
const Transaction = require("../src/models/Transaction");

test("wallet balance cannot be negative", async () => {
  const wallet = new Wallet({ userId: "a", balance: -1 });
  await assert.rejects(wallet.validate(), /balance/);
});

test("transaction requires success or failed status", async () => {
  const transaction = new Transaction({
    from: "a",
    to: "b",
    amount: 100,
    status: "pending",
    idempotencyKey: "key-1"
  });

  await assert.rejects(transaction.validate(), /status/);
});

test("transaction idempotency key is required", async () => {
  const transaction = new Transaction({
    from: "a",
    to: "b",
    amount: 100,
    status: "success"
  });

  await assert.rejects(transaction.validate(), /idempotencyKey/);
});
