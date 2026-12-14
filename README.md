# Wallet and Coupon API

Node.js, Express, and MongoDB implementation for wallet transfers and coupon redemption.

## Setup

```bash
npm install
cp .env.example .env
npm start
```

Set `MONGODB_URI` in `.env` to your MongoDB Atlas connection string. The API loads this file when it starts. Make sure the URI includes the database name and that your Atlas network access settings allow your computer to connect.

MongoDB must support replica-set transactions. MongoDB Atlas does.
At startup, the app initializes its models and creates the `wallets`, `transactions`, and `coupons` collections if they do not exist. The app does not provide endpoints to create wallets or coupons, so add their initial documents in Atlas Data Explorer as shown below.

## Test with Postman

1. Start the server with `npm start`.
2. In Postman, choose **Import** and select `postman/Wallet-Coupon-API.postman_collection.json`.
3. If needed, edit the collection variables (`baseUrl`, `senderId`, `recipientId`, `transferAmount`, `idempotencyKey`, and `couponCode`).
4. Create two documents in your Atlas database's `wallets` collection:

   ```json
   { "userId": "alice", "balance": 100 }
   ```

   ```json
   { "userId": "bob", "balance": 50 }
   ```

   These match the default collection variables. Change either the documents or the variables if you use different user IDs.
5. Create a coupon document in the `coupons` collection:

   ```json
   { "code": "SAVE10", "maxUses": 2, "usedCount": 0 }
   ```

6. Send **Health check** and confirm the response is `{ "status": "ok" }`.
7. Send **Transfer money**. Confirm it returns a transaction. Then send **Retry same transfer (idempotency check)**; it should return the saved transaction without transferring again.
8. Send **Transfer more than balance (expected failure)** to check the insufficient-balance error.
9. Send **Redeem coupon** twice to use its two allowed redemptions. Send it a third time to check the usage-limit error.

The collection's default transfer key is `transfer-001`. To make a new transfer, change the collection variable `idempotencyKey` to a new unique value. To repeat a transfer safely, keep the same key.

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
