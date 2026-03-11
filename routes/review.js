const express = require("express");
const router =express.Router({mergeParams:true});
const Listing = require("../models/listing.js");

const {reviewSchema}=require("../schema.js");
const wrapAsync = require("../utils/wrapAsync.js");
const expressError=require("../utils/expressError.js");
const Review = require("../models/reviews.js");
const {isLoggedin, isOwner,validateListing,validateReview, isReviewAuthor} = require("../middleware.js");
const reviewController=require("../controllers/review.js");




 


//review route(post)
router.post("/",isLoggedin,validateReview, wrapAsync(reviewController.createReview));

//review delete route
router.delete("/:reviewId",isLoggedin,isReviewAuthor, wrapAsync(reviewController.destroyReview));

module.exports=router;