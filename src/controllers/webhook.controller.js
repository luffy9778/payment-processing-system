const { PAYMENT_STATUS } = require("../constants/payment.constants");
const Payment = require("../models/Payment");
const { createEvent } = require("../services/paymentEvent.service");

exports.handleWebhook = async (req, res) => {
  try {
    const { paymentId, status } = req.body;
    if (!paymentId || !status) {
      return res.status(400).json({
        message: "paymentId and status are required",
      });
    }
    const payment = await Payment.findOne({
      paymentId,
    });

    if (!payment) return res.sendStatus(404);

    if (payment.status === PAYMENT_STATUS.SUCCESS) return res.sendStatus(200);

    payment.status = status;

    await payment.save();
    await createEvent(paymentId, "WEBHOOK_RECEIVED", {
      status,
    });

    res.sendStatus(200);
  } catch (error) {
    next(error);
  }
};
