const User=require("../models/user");

module.exports.getsignup=(req,res)=> {
    res.render("user/signup.ejs");
};

module.exports.signUp=async(req,res) => {
    try{
        let{username,email,password}=req.body;
    const newUser = new User({username,email});
    const registerdUser = await User.register(newUser,password);
    console.log(registerdUser);
    req.login(registerdUser,(err)  => {
        
        if(err){
            return next(err);
        }
         req.flash("success","Welcome to WanderLust");
         res.redirect("/listings");
    });
    }catch(e) {
        req.flash("error",e.message);
        res.redirect("/signup");
    }
};

module.exports.getlogin=(req,res)=> {
    res.render("user/login.ejs");
};

module.exports.login=async(req,res)=> {
        req.flash("success","Welcome to wanderlust");
        let redirectUrl=res.locals.redirectUrl || "/listings";
        res.redirect(redirectUrl);
    };

module.exports.logout=(req,res,next) => {
    req.logout((err) => {
        if(err){
            return next(err);
        }
        req.flash("success","You logged out successfully");
        res.redirect("/listings");
    })
};
