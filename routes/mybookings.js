const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const { isLoggedIn } = require("../middleware.js");
const bookingController = require("../controllers/booking.js");

router.get("/", isLoggedIn, wrapAsync(bookingController.myBookings));
router.post("/:bookingId/cancel", isLoggedIn, wrapAsync(bookingController.cancelBooking));
router.get("/:bookingId/payment", isLoggedIn, wrapAsync(bookingController.showPaymentPage));
router.post("/:bookingId/confirm", isLoggedIn, wrapAsync(bookingController.confirmPayment));

module.exports = router;