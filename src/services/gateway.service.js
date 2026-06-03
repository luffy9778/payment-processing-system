const { PAYMENT_STATUS } = require("../constants/payment.constants");

const processGateway = async () => {
  const random = Math.random();

  const delay = Math.floor(Math.random() * 5000);

  await new Promise((resolve) => setTimeout(resolve, delay));

  if (random < 0.6) return PAYMENT_STATUS.SUCCESS;

  if (random < 0.9) return PAYMENT_STATUS.FAILED;

  throw new Error("Gateway Timeout");
};

module.exports = {
  processGateway,
};
