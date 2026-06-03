const { Queue } = require("bullmq");
const connection = require("../config/redis");

const paymentQueue = new Queue("paymentQueue", { connection });

module.exports = paymentQueue;
