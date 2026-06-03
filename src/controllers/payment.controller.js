const Payment = require("../models/Payment");
const PaymentEvent = require("../models/PaymentEvent");
const paymentQueue = require("../queues/payment.queue");
const { v4: uuid } = require("uuid");
const { createEvent } = require("../services/paymentEvent.service");
const {
  ALLOWED_CURRENCIES,
  PAYMENT_STATUS,
} = require("../constants/payment.constants");

exports.createPayment = async (req, res, next) => {
  try {
    const { amount, currency } = req.body;

    const key = req.headers["idempotency-key"];
    if (!key) {
      return res.status(400).json({
        message: "Idempotency-Key header is required",
      });
    }
    if (!amount || amount <= 0) {
      return res.status(400).json({
        message: "Amount must be greater than 0",
      });
    }

    if (!currency || !ALLOWED_CURRENCIES.includes(currency)) {
      return res.status(400).json({
        message: "Invalid currency",
      });
    }

    const existing = await Payment.findOne({
      idempotencyKey: key,
    });

    if (existing) return res.status(200).json(existing);

    const payment = await Payment.create({
      paymentId: uuid(),
      amount,
      currency,
      idempotencyKey: key,
    });

    await createEvent(payment.paymentId, "PAYMENT_CREATED");
    try {
      await paymentQueue.add(
        "process-payment",
        {
          paymentId: payment.paymentId,
        },
        {
          attempts: Number(process.env.MAX_RETRY_ATTEMPTS),

          backoff: {
            type: "exponential",
            delay: Number(process.env.BACKOFF_DELAY),
          },
        },
      );
    } catch (error) {
      payment.status = PAYMENT_STATUS.FAILED;

      await payment.save();

      await createEvent(payment.paymentId, "QUEUE_FAILED");

      throw error;
    }

    res.status(201).json(payment);
  } catch (error) {
    next(error);
  }
};

exports.getPayment = async (req, res, next) => {
  try {
    const payment = await Payment.findOne({
      paymentId: req.params.id,
    });

    if (!payment) {
      return res.status(404).json({
        message: "Payment not found",
      });
    }

    return res.json(payment);
  } catch (error) {
    next(error);
  }
};

exports.getPaymentHistory = async (req, res, next) => {
  try {
    const events = await PaymentEvent.find({
      paymentId: req.params.id,
    }).sort({
      createdAt: 1,
    });

    return res.json(events);
  } catch (error) {
    next(error);
  }
};
