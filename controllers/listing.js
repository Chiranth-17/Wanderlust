const Listing= require("../models/listing.js");
const mbxGeocoding = require('@mapbox/mapbox-sdk/services/geocoding');
const mapToken=process.env.MAP_TOKEN;
const geocodingClient = mbxGeocoding({ accessToken: mapToken });


module.exports.index=async (req,res)=>{
    const allListings= await Listing.find({});
    // console.log(all);
    return res.render("listings/index.ejs",{allListings});
};

module.exports.renderNewForm=(req,res)=>{
 
    res.render("listings/new.ejs");
};

module.exports.showListing=async (req,res)=>{
//    let {id}= req.params;
//   const listing=await Listing.findById(id).populate({path:"reviews",populate:{path:"author"}}).populate("owner");
// if(!listing){
//   req.flash("error"," Listing You Created Does Not Exist");
//   res.redirect("/listings");
// } else {
//   res.render("listings/show.ejs",{listing});
// }

  let { id } = req.params;
  const listing = await Listing.findById(id).populate({ path: "reviews", populate: { path: "author" } }).populate("owner");
  if (!listing) {
    req.flash("error", "Listing You Created Does Not Exist");
    res.redirect("/listings");
  } else {
    res.render("listings/show", { listing, MAP_TOKEN: process.env.MAP_TOKEN });

  }
};


module.exports.createListing=async (req, res, next) => {
  //   if(!req.body.listing){
  //   throw new expressError(400,"send a valid data for listing");
  // }
    // let result = listingSchema.validate(req.body);
    // console.log(result);
    // if(result.error){
    //   throw new expressError(400,result.error);
    // }
        // let { title, description, image, price, location, country } = req.body;

        // // Create a new listing instance
        // let newListing = new Listing({
        //     title,
        //     description,
        //     image,
        //     price,
        //     location,
        //     country
        // });
 let response =     await  geocodingClient.forwardGeocode({
  query: req.body.listing.location,
  limit: 1
})
  .send()
  // .then(response => {
  //   const match = response.body;  not required just use await when using async
  // });
  
        let url = req.file.path;
        let filename=req.file.filename;
        // console.log(url);
        // console.log(filename);
        let newListing = new Listing(req.body.listing);
        newListing.owner=req.user._id;
         newListing.image={url,filename};
         newListing.geometry=response.body.features[0].geometry;

        // Save it and await the result
        let savedListing=await newListing.save();
        console.log(savedListing);
        req.flash("success","New Listing Created");

        // Redirect after successful save
        res.redirect("/listings");


};

module.exports.renderEditForm=async (req,res)=>{
     let {id}= req.params;
  const listing=await Listing.findById(id);
  if(!listing){
  req.flash("error"," Listing You Created Does Not Exist");
  res.redirect("/listings");
}else{
  
  let originalImageUrl=listing.image.url;
  originalImageUrl=originalImageUrl.replace("/upload","/upload/w_250/h_300/");
  console.log(originalImageUrl);
  
  res.render("listings/edit.ejs",{listing,originalImageUrl});
}

    
};
module.exports.updateListing=async (req, res) => {

  // if(!req.body.listing){
  //   throw new expressError(400,"send a valid data for listing");
  // }
    // console.log("PATCH hit", req.body);
    const { id } = req.params;
  
   let listing= await Listing.findByIdAndUpdate(id, req.body.listing, { runValidators: true, new: true });
   if(typeof req.file!=="undefined"){
 let url = req.file.path;
        let filename=req.file.filename;
        listing.image={url,filename};
         await listing.save();
   }
  
    req.flash("success"," Listing Updated");
    res.redirect(`/listings/${id}`);

  
};
module.exports.deleteListing=async (req,res)=>{
    let {id}= req.params;
   let deletedlisting= await Listing.findByIdAndDelete(id,{runValidators:true,new:true});
   console.log(deletedlisting);
   req.flash("success"," Listing Deleted");
    res.redirect("/listings");

};