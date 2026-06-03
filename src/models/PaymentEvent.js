const mongoose = require("mongoose");

const paymentEventSchema = new mongoose.Schema(
  {
    paymentId: {
      type: String,
      required: true,
    },

    eventType: {
      type: String,
      required: true,
    },

    metadata: {
      type: Object,
      default: {},
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("PaymentEvent", paymentEventSchema);
