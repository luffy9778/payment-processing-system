const PaymentEvent = require("../models/PaymentEvent");

const createEvent = async (paymentId, eventType, metadata = {}) => {
  await PaymentEvent.create({
    paymentId,
    eventType,
    metadata,
  });
};

module.exports = {
  createEvent,
};
