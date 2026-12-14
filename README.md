# Wallet and Coupon API

Node.js, Express, and MongoDB implementation for wallet transfers and coupon redemption.

## Setup

```bash
npm install
cp .env.example .env
npm start
```

MongoDB must be running and support replica-set transactions. MongoDB Atlas or a Docker single-node replica set will work.

## Wallet transfer

```bash
curl -X POST http://localhost:3000/api/wallet/transfer \
  -H "Content-Type: application/json" \
  -H "x-user-id: alice" \
  -H "Idempotency-Key: transfer-001" \
  -d '{"toUserId":"bob","amount":25}'
```

Create the two wallet documents in MongoDB first.

The transfer debits and credits both wallets inside a MongoDB session transaction. Reusing the same `Idempotency-Key` returns the original transaction instead of repeating the transfer.

## Coupon redemption

```bash
curl -X POST http://localhost:3000/api/coupons/SAVE10/redeem
```

The coupon `usedCount` increment and usage-limit check are atomic.
