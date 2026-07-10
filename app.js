if(process.env.NODE_ENV != "production"){
    require('dotenv').config({ quiet: true });
}
console.log(process.env.SECRET)

const express = require("express");
const mongoose = require("mongoose");
const rateLimit = require("express-rate-limit");
const mongoSanitize = require("express-mongo-sanitize");
const helmet = require("helmet");
const Listing = require("./models/listing.js");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const ExpressError = require("./utils/ExpressError.js");
const listingRouter=require("./routes/listing.js");
const reviewRouter=require("./routes/review.js");
const bookingRouter=require("./routes/booking.js");
const userRouter=require("./routes/user.js");
const myBookingsRouter = require("./routes/mybookings.js");
const wishlistRouter = require("./routes/wishlist.js");

const session = require("express-session");
const flash = require("connect-flash");
const passport=require("passport");
const localStrategy=require("passport-local");
const User=require("./models/user.js");
let port = 8080;

const app = express();

const MONGO_URL = process.env.MONGO_URL;

main()
.then(() => {
console.log("connect to DB");
})
.catch((err) => {
    console.log("error")
});
async function main() {
  await mongoose.connect(MONGO_URL);
}

app.set("view engine","ejs");
app.set("views",path.join(__dirname,"views"));
app.use(express.urlencoded({extended:true}));
app.use(methodOverride("_method"));
app.engine('ejs',ejsMate);
app.use(express.static(path.join(__dirname,"/public")));

app.use(helmet({
    contentSecurityPolicy: false,
}));
app.use((req, res, next) => {
    if (req.body) mongoSanitize.sanitize(req.body);
    if (req.params) mongoSanitize.sanitize(req.params);
    next();
});

const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each IP to 100 requests per window
    message: "Too many requests from this IP, please try again later.",
});
app.use(limiter);

const sessionOptions={
    secret:process.env.SECRET || "mysupersecretstring",
    resave:false,
    saveUninitialized:true,
    cookie:{
        expires:Date.now() + 7*24*60*60*1000,
        maxAge:7*24*60*60*1000,
        httpOnly:true,
    },
};

app.use(session(sessionOptions));
app.use(flash());

app.use(passport.initialize());
app.use(passport.session());
passport.use(new localStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

app.use((req,res,next) => {
    res.locals.success=req.flash("success");
    res.locals.error=req.flash("error");
    res.locals.currUser=req.user;
    next();
});

app.use("/listings",listingRouter);
app.use("/listings/:id/reviews",reviewRouter);
app.use("/listings/:id/bookings", bookingRouter);
app.use("/", wishlistRouter);
app.use("/",userRouter);
app.use("/bookings", myBookingsRouter);


app.use((req, res) => {
    res.status(404).send("Page not found");
});
app.use((err, req, res, next) => {
    let {statusCode = 500, message = "Something is wrong"} = err;
    res.status(statusCode).send(message);
});
app.listen(8080,() => {
    console.log("app listening on port ")
});