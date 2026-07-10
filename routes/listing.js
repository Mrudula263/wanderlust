const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const Listing = require("../models/listing.js");
const {isLoggedIn,isOwner,validateListing} = require("../middleware.js");

const ListingController=require("../controllers/listings.js");
const multer=require('multer');
const {storage} = require("../cloudConfig.js");
const upload=multer({storage})

router.route("/")
.get(wrapAsync(ListingController.index))
.post(
    isLoggedIn,
    upload.array('listing[image]',6),
    validateListing,
    wrapAsync(ListingController.create)
);


//New route
router.get("/new",isLoggedIn,ListingController.renderFormNew);

//show and update and delete
router.route("/:id")
.get(wrapAsync(ListingController.show))
.put(
    isLoggedIn,
    isOwner,
    upload.array('listing[image]',6),
    validateListing,wrapAsync(ListingController.update)
)
.delete(
    isLoggedIn,
    isOwner,
    wrapAsync(ListingController.delete));


//Edit route
router.get("/:id/edit",
    isLoggedIn,
    isOwner, 
    wrapAsync(ListingController.edit));

module.exports=router;