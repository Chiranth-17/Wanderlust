const express = require("express");
const router =express.Router({mergeParams:true});
const wrapAsync = require("../utils/wrapAsync.js");
const {isLoggedin, isOwner,validateListing} = require("../middleware.js");
const listingController=require("../controllers/listing.js");
const multer  = require('multer');
const {storage}= require("../cloudconfig.js");
const upload = multer({ storage });

router.route("/")
.get(wrapAsync(listingController.index))// index route
.post(isLoggedin,upload.single('listing[image]'),validateListing, wrapAsync(listingController.createListing));
// create route


//new route
router.get("/new",isLoggedin ,listingController.renderNewForm);


router.route("/:id")
.get(wrapAsync(listingController.showListing))//show
.put(isLoggedin,isOwner,upload.single('listing[image]'),validateListing, wrapAsync(listingController.updateListing))//update
.delete(isLoggedin,wrapAsync(listingController.deleteListing));//delete route



//edit route
router.get("/:id/edit",isLoggedin,isOwner,wrapAsync(listingController.renderEditForm));







module.exports=router;