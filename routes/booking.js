const express = require("express");
const router = express.Router({ mergeParams: true });
const wrapAsync = require("../utils/wrapAsync.js");
const { isLoggedIn } = require("../middleware.js");
const bookingController = require("../controllers/booking.js");

router.post("/", isLoggedIn, wrapAsync(bookingController.createBooking));
router.get("/booked-dates", wrapAsync(bookingController.getBookedDates));
router.get("/manage", isLoggedIn, wrapAsync(bookingController.listingBookings));

module.exports = router;