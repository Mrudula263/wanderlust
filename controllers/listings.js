const Listing=require("../models/listing");
const mbxGeoCoding = require('@mapbox/mapbox-sdk/services/geocoding');
const mapToken=process.env.MAP_TOKEN;
const geocodingClient = mbxGeoCoding({ accessToken: mapToken });
module.exports.index=(async (req,res) => {
    const { destination } = req.query;
    let allListings;

    if (destination && destination.trim() !== "") {
        const safeSearch = destination.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const searchRegex = new RegExp(safeSearch, "i");

        allListings = await Listing.find({
            $or: [
                { location: searchRegex },
                { country: searchRegex },
                { title: searchRegex },
            ]
        });
    } else {
        allListings = await Listing.find({});
    }

    res.render("listings/index",{allListings, destination});
});

module.exports.renderFormNew=(req,res) => {
    res.render("listings/new.ejs");
};

module.exports.show=async (req, res) => {
    let {id} = req.params;
    const listing = await Listing.findById(id)
    .populate({
        path:"reviews",
        populate:{
            path:"author",
        },
    })
    .populate("owner");
    if(!listing){
        req.flash("error","Listing does not exist");
        res.redirect("/listings");
    }
    res.render("listings/show",{listing});
};

module.exports.create=async (req,res,next) => {
    let response=await geocodingClient.forwardGeocode({
         query: req.body.listing.location,
         limit: 1
         })
         .send();

    const newListing = new Listing(req.body.listing);
    newListing.owner=req.user._id;
    newListing.images = req.files.map(f => ({ url: f.path, filename: f.filename }));
    newListing.geometry = response.body.features[0].geometry;
    let savedListing=await newListing.save();
    req.flash("success","New listing created!");
    res.redirect("/listings");
    };

module.exports.edit=async (req,res) => {
     let {id} = req.params;
    const listing = await Listing.findById(id);
    res.render("listings/edit.ejs",{listing});
};

module.exports.update=async (req,res) => {
    let {id} = req.params;
    let listing = await Listing.findById(id);
    Object.assign(listing, req.body.listing);

    if(req.files && req.files.length > 0){
        const newImages = req.files.map(f => ({ url: f.path, filename: f.filename }));
        listing.images = [...listing.images, ...newImages];
    }

    await listing.save();
    req.flash("success","Listing updated!");
    res.redirect(`/listings/${id}`);
};

module.exports.delete=async (req,res) => {
    let {id} = req.params;
    let deletedListing=await Listing.findByIdAndDelete(id);
    req.flash("success","Listing deleted!");
    res.redirect("/listings");
};