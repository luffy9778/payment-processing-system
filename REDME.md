# Payment Processing System

A backend payment processing system that simulates real-world payment gateway behavior.

## Features

- Payment Creation
- Payment Status Tracking
- Idempotency Support
- Queue-Based Processing using BullMQ
- Retry Logic with Exponential Backoff
- External Gateway Simulation
- Webhook Handling
- Payment Event History
- Concurrency Control

---

## Tech Stack

- Node.js
- Express.js
- MongoDB
- Mongoose
- Redis
- BullMQ

---

## Setup

### Install Dependencies

```bash
npm install
```

### Environment Variables

Create a `.env` file:

```env
PORT=5000

MONGO_URI=mongodb://localhost:27017/payments

REDIS_HOST=localhost
REDIS_PORT=6379

MAX_RETRY_ATTEMPTS=5
BACKOFF_DELAY=1000
```

### Start MongoDB

Make sure MongoDB is running.

### Start Redis

If using Docker:

```bash
docker run -d -p 6379:6379 redis
```

### Start API Server

```bash
npm run dev
```

### Start Worker

```bash
npm run worker
```

---

## API Endpoints

### Create Payment

```http
POST /payments
```

Headers:

```http
Idempotency-Key: abc123
```

Body:

```json
{
  "amount": 1000,
  "currency": "INR"
}
```

---

### Get Payment Status

```http
GET /payments/:paymentId
```

---

### Get Payment History

```http
GET /payments/:paymentId/history
```

---

### Webhook

```http
POST /webhook
```

Body:

```json
{
  "paymentId": "payment-id",
  "status": "SUCCESS"
}
```

---

## Payment Flow

1. Client creates a payment.
2. Payment is stored with status `PENDING`.
3. Payment is pushed to BullMQ queue.
4. Worker picks up the payment.
5. Status changes to `PROCESSING`.
6. Mock payment gateway is called.
7. Payment becomes:
   - `SUCCESS`
   - `FAILED`
   - Retry on timeout/error
8. Payment events are stored for audit history.

---

## Idempotency

The API requires an `Idempotency-Key` header.

If the same request is sent multiple times with the same key, the existing payment is returned instead of creating a duplicate payment.

---

## Retry Strategy

Failed gateway timeouts are retried automatically using BullMQ.

Configuration:

```env
MAX_RETRY_ATTEMPTS=5
BACKOFF_DELAY=1000
```

Exponential backoff is used between retries.

---
