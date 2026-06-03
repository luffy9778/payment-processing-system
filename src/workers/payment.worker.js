require("dotenv").config();
const connectDB = require("../config/db");

const { Worker } = require("bullmq");
const Payment = require("../models/Payment");
const { processGateway } = require("../services/gateway.service");
const connection = require("../config/redis");
const { createEvent } = require("../services/paymentEvent.service");
const { PAYMENT_STATUS } = require("../constants/payment.constants");
const startWorker = async () => {
  try {
    await connectDB();

    console.log("Worker Connected To MongoDB");

    const worker = new Worker(
      "paymentQueue",

      async (job) => {
        const payment = await Payment.findOneAndUpdate(
          {
            paymentId: job.data.paymentId,

            status: {
              $in: [PAYMENT_STATUS.PENDING, PAYMENT_STATUS.PROCESSING],
            },
          },

          {
            status: PAYMENT_STATUS.PROCESSING,
          },
          {
            returnDocument: "after",
          },
        );

        if (!payment) return;

        await createEvent(payment.paymentId, "PROCESSING_STARTED");

        try {
          const result = await processGateway();

          payment.status = result;

          await payment.save();

          if (result === PAYMENT_STATUS.SUCCESS) {
            await createEvent(payment.paymentId, "PAYMENT_SUCCESS");
          }
          if (result === PAYMENT_STATUS.FAILED) {
            await createEvent(payment.paymentId, "PAYMENT_FAILED");
          }
        } catch (error) {
          console.error("WORKER ERROR:", error);

          payment.retryCount++;

          await payment.save();

          await createEvent(payment.paymentId, "RETRY_ATTEMPT", {
            retryCount: payment.retryCount,
          });
          throw error;
        }
      },

      {
        connection,
      },
    );

    worker.on("failed", async (job, error) => {
      console.error(`Job failed for payment ${job.data.paymentId}`);

      if (job.attemptsMade >= job.opts.attempts) {
        console.log(`Permanent failure for payment ${job.data.paymentId}`);

        await Payment.findOneAndUpdate(
          {
            paymentId: job.data.paymentId,
          },
          {
            status: PAYMENT_STATUS.FAILED,
          },
        );

        await createEvent(job.data.paymentId, "PAYMENT_FAILED_FINAL");
      }
    });
  } catch (error) {
    console.error(error);

    process.exit(1);
  }
};
startWorker();
