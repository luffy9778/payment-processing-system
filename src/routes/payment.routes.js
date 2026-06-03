const router = require("express").Router();

const {
  createPayment,
  getPayment,
  getPaymentHistory,
} = require("../controllers/payment.controller");

router.post("/", createPayment);

router.get("/:id", getPayment);

router.get("/:id/history", getPaymentHistory);

module.exports = router;
