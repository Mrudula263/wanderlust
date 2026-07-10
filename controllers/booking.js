const Booking = require("../models/booking");
const Listing = require("../models/listing");

module.exports.createBooking = async (req, res) => {
    let { id } = req.params; // listing id
    let { checkIn, checkOut } = req.body;

    checkIn = new Date(checkIn);
    checkOut = new Date(checkOut);

    // Basic sanity check: checkout must be after checkin
    if (checkOut <= checkIn) {
        req.flash("error", "Check-out date must be after check-in date.");
        return res.redirect(`/listings/${id}`);
    }

    // Check for overlapping bookings on this listing
    const conflictingBooking = await Booking.findOne({
        listing: id,
        status: { $ne: "cancelled" },
        $or: [
            { checkIn: { $lt: checkOut }, checkOut: { $gt: checkIn } }
        ]
    });

    if (conflictingBooking) {
        req.flash("error", "Those dates are not available. Please choose different dates.");
        return res.redirect(`/listings/${id}`);
    }

    const listing = await Listing.findById(id);

    // Calculate number of nights and total price
    const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
    const totalPrice = nights * listing.price;

    const newBooking = new Booking({
        listing: id,
        guest: req.user._id,
        checkIn,
        checkOut,
        totalPrice,
    });
    await newBooking.save();

    res.redirect(`/bookings/${newBooking._id}/payment`);
};

module.exports.myBookings = async (req, res) => {
    const bookings = await Booking.find({ guest: req.user._id })
        .populate("listing")
        .sort({ checkIn: 1 });

    res.render("bookings/index", { bookings });
};
module.exports.getBookedDates = async (req, res) => {
    let { id } = req.params;
    const bookings = await Booking.find({
        listing: id,
        status: { $ne: "cancelled" },
    });

    const bookedRanges = bookings.map(b => ({
        from: b.checkIn,
        to: b.checkOut,
    }));

    res.json(bookedRanges);
};
module.exports.cancelBooking = async (req, res) => {
    let { bookingId } = req.params;
    const booking = await Booking.findById(bookingId);

    if (!booking) {
        req.flash("error", "Booking not found.");
        return res.redirect("/bookings");
    }

    if (!booking.guest.equals(req.user._id)) {
        req.flash("error", "You are not allowed to cancel this booking.");
        return res.redirect("/bookings");
    }

    booking.status = "cancelled";
    await booking.save();

    req.flash("success", "Booking cancelled.");
    res.redirect("/bookings");
};
module.exports.listingBookings = async (req, res) => {
    let { id } = req.params; // listing id
    const listing = await Listing.findById(id);

    if (!listing) {
        req.flash("error", "Listing not found.");
        return res.redirect("/listings");
    }

    if (!listing.owner._id.equals(req.user._id)) {
        req.flash("error", "You are not allowed to view this.");
        return res.redirect("/listings");
    }

    const bookings = await Booking.find({ listing: id, status: { $ne: "cancelled" } })
        .populate("guest")
        .sort({ checkIn: 1 });

    res.render("bookings/listingBookings", { bookings, listing });
};
module.exports.showPaymentPage = async (req, res) => {
    let { bookingId } = req.params;
    const booking = await Booking.findById(bookingId).populate("listing");

    if (!booking) {
        req.flash("error", "Booking not found.");
        return res.redirect("/bookings");
    }

    if (!booking.guest.equals(req.user._id)) {
        req.flash("error", "You are not allowed to view this.");
        return res.redirect("/bookings");
    }

    res.render("bookings/payment", { booking });
};

module.exports.confirmPayment = async (req, res) => {
    let { bookingId } = req.params;
    const booking = await Booking.findById(bookingId);

    if (!booking) {
        req.flash("error", "Booking not found.");
        return res.redirect("/bookings");
    }

    if (!booking.guest.equals(req.user._id)) {
        req.flash("error", "You are not allowed to do this.");
        return res.redirect("/bookings");
    }

    booking.status = "confirmed";
    await booking.save();

    req.flash("success", "Payment successful! Your booking is confirmed.");
    res.redirect("/bookings");
};