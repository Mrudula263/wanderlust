const User = require("../models/user.js");
const Listing = require("../models/listing.js");

module.exports.toggleSave = async (req, res) => {
    let { id } = req.params; // listing id
    const user = await User.findById(req.user._id);

    const alreadySaved = user.savedListings.includes(id);

    if (alreadySaved) {
        user.savedListings.pull(id);
        req.flash("success", "Removed from wishlist.");
    } else {
        user.savedListings.push(id);
        req.flash("success", "Added to wishlist!");
    }

    await user.save();
    res.redirect(`/listings/${id}`);
};

module.exports.showWishlist = async (req, res) => {
    const user = await User.findById(req.user._id).populate("savedListings");
    res.render("wishlist/index", { savedListings: user.savedListings });
};