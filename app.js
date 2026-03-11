if(process.env.NODE_ENV != "production"){
  require("dotenv").config();
}


const express = require("express");
const app = express();
const mongoose = require("mongoose");
const port = 8080;
const Listing = require("./models/listing.js");
const path = require("path");
const methodOverride=require("method-override");
// const expressLayouts = require('express-ejs-layouts');
// app.use(expressLayouts);
// app.set('layout', 'layouts/boilerplate'); // Sets the default layout file
const ejsMate = require("ejs-mate");
const wrapAsync = require("./utils/wrapAsync.js");
const {listingSchema,reviewSchema}=require("./schema.js");
const expressError=require("./utils/expressError.js");
const { uniqueNamesGenerator, adjectives, colors, animals } = require('unique-names-generator');
app.engine('ejs',ejsMate);
app.use(express.static(path.join(__dirname, "public")));
const Review = require("./models/reviews.js");
const reviewsRouter = require("./routes/review.js");
const listingsRouter= require("./routes/listing.js");

const userRouter= require("./routes/user.js");
const session = require("express-session");
const flash = require("connect-flash");
const passport = require("passport");
const LocalStatergy = require("passport-local");
const User=require("./models/user.js");





main()
  .then(() => { console.log("connection Successful") })
  .catch((err) => console.log(err));

async function main() {
  await mongoose.connect('mongodb://127.0.0.1:27017/wanderlust');
}
app.set("views", path.join(__dirname, "views"));
app.set("view engine", "ejs");
app.use(express.urlencoded({extended:true}));
app.use(methodOverride('_method'));


const sessionOptions = {
  secret: "mysupersecretcode",
  resave: false,
  saveUninitialized: true,
  cookie: {
    expires: new Date(Date.now() + 7*24*60*60*1000),
    maxAge: 7*24*60*60*1000,
    httpOnly: true,
  }
};
// app.get("/", (req, res) => {
//   res.send("HI I AM ROOT");
// });


app.use(session(sessionOptions));
app.use(flash());
app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStatergy(User.authenticate()));

passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

app.use((req,res,next)=>{
  res.locals.success=req.flash("success");
   res.locals.error=req.flash("error");
   res.locals.currUser=req.user;
  

  next();
});


// app.get("/demouser", async (req, res) => {
//     let fakeUser = new User({
//         email: "student@gmail.com",
//         username: "delta-student",
//     });
//     let newUser = await User.register(fakeUser, "helloworld");
//     res.send(newUser);
// });



app.use("/listings",listingsRouter);
app.use("/listings/:id/reviews",reviewsRouter);
app.use("/",userRouter)









// app.get("/testlisting", async (req, res) => {
//   try {
//     let sampleListing = new Listing({
//       title: "My New Villa",
//       description: "By The Beach",
//       price: 1200,
//       location: "Goa",
//       country: "India"
//     });
//     await sampleListing.save();
//     console.log("sample was Saved");
//     res.send("successful testing");
//   } catch (err) {
//     console.error("Error saving listing:", err);
//     res.status(500).send("Failed to save listing");
//   }
// });
app.all("/{*catchall}", (req, res, next) => {
  next(new expressError(404, "Page Not Found"));
});



app.use((err, req, res, next) => {
    let { statusCode = 500, message = "Something went wrong" } = err;
    res.status(statusCode).render("listings/error.ejs",{message});
});


app.listen(port, () => {
  console.log(`listening on port ${port}`);
});
