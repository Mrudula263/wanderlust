const Listing=require("../models/listing");
const Review = require("../models/review");

module.exports.createReview=async(req,res) => {
    console.log(req.params.id);
    let listing = await Listing.findById(req.params.id);
    let newReview = new Review(req.body.review);
    newReview.author=req.user._id;
    listing.reviews.push(newReview._id);
    await listing.save();
    await newReview.save();
    res.redirect(`/listings/${listing._id}`);

};

module.exports.deleteReview=async(req,res) => {
        let {id,reviewId}=req.params;
        reviewId = reviewId.trim();  
        await Listing.findByIdAndUpdate(id,{$pull:{reviews:reviewId}});
        await Review.findByIdAndDelete(reviewId);
        res.redirect(`/listings/${id}`);
    };