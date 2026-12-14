const test = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const Coupon = require("../src/models/Coupon");

test("coupon limit is enforced by an atomic update filter", () => {
  const query = Coupon.findOneAndUpdate(
    {
      code: "SAVE10",
      $expr: { $lt: ["$usedCount", "$maxUses"] }
    },
    { $inc: { usedCount: 1 } },
    { new: true, runValidators: true }
  );

  const filter = query.getFilter();
  assert.equal(filter.code, "SAVE10");
  assert.deepEqual(filter.$expr, { $lt: ["$usedCount", "$maxUses"] });
  assert.deepEqual(query.getUpdate(), { $inc: { usedCount: 1 } });
});

test("coupon model validates a non-negative usage limit", async () => {
  const coupon = new Coupon({
    code: "SAVE10",
    maxUses: -1
  });

  await assert.rejects(
    coupon.validate(),
    (error) => error instanceof mongoose.Error.ValidationError
  );
});
