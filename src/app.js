const express = require("express");
const errorHandler = require("./middlewares/error.middleware");

const app = express();

app.use(express.json());

app.use("/payments", require("./routes/payment.routes"));

app.use("/webhook", require("./routes/webhook.routes"));

app.use(errorHandler);

module.exports = app;
