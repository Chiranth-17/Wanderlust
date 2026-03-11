// const mongoose=require("mongoose");
// const initData = require("./data.js");
// const Listing = require("../models/listing"); // adjust path
// const mbxGeocoding = require("@mapbox/mapbox-sdk/services/geocoding");
// require("dotenv").config();

// const mapToken = process.env.MAP_TOKEN;
// const geocodingClient = mbxGeocoding({ accessToken: mapToken });
// main()
//   .then(() => { console.log("connection Successful") })
//   .catch((err) => console.log(err));

// async function main() {
//   await mongoose.connect('mongodb://127.0.0.1:27017/wanderlust', {
//   useNewUrlParser: true,
//   useUnifiedTopology: true
// });
// };

// // const initDB = async ()=>{
// //     await Listing.deleteMany({});
// //     initData.data=initData.map((obj)=>({...obj,owner:'68d55a11ee65c1806e201462'}));
// //     await Listing.insertMany(initData.data);
// //     console.log("data was successfully Initialized");
// // };

// const initDB = async () => {
//   await Listing.deleteMany({});
//   initData.data = await Promise.all(
//     initData.map(async (obj) => {
//       const geoData = await geocodingClient
//         .forwardGeocode({
//           query: obj.location,
//           limit: 1
//         })
//         .send();

//       const geometry = geoData.body.features[0].geometry;

//       return {
//         ...obj,
//         owner: '68d55a11ee65c1806e201462',
//         geometry: geometry // <-- Add geometry to each listing
//       };
//     })
//   );

//   await Listing.insertMany(initData.data);
//   console.log("✅ Data was successfully initialized with geometry.");
// };

// async function run() {
//   await main();       // connect to DB
//   await initDB();     // initialize data
// }

// run().catch(console.error);


// // updateGeometry.js (or run in a route temporarily)







// async function updateListingsWithGeometry() {
//   const listings = await Listing.find({ geometry: { $exists: false } }); // find those missing geometry

//   for (let listing of listings) {
//     try {
//       const response = await geocodingClient
//         .forwardGeocode({
//           query: listing.location,
//           limit: 1
//         })
//         .send();

//       const geometry = response.body.features[0]?.geometry;
//       if (geometry) {
//         listing.geometry = geometry;
//         await listing.save();
//         console.log(`Updated listing: ${listing.title}`);
//       } else {
//         console.warn(`No geometry found for: ${listing.title} (${listing.location})`);
//       }
//     } catch (err) {
//       console.error(`Error updating ${listing.title}:`, err.message);
//     }
//   }

//   mongoose.connection.close();
// }

// updateListingsWithGeometry();


require("dotenv").config();
const mongoose = require("mongoose");
const initData = require("./data.js");
const Listing = require("../models/listing");
const mbxGeocoding = require("@mapbox/mapbox-sdk/services/geocoding");

const mapToken = process.env.MAP_TOKEN;
const geocodingClient = mbxGeocoding({ accessToken: mapToken });

async function main() {
  await mongoose.connect('mongodb://127.0.0.1:27017/wanderlust');
  console.log("✅ MongoDB connection successful");
}

async function initDB() {
  await Listing.deleteMany({});
  console.log("🧹 Old listings deleted");

  const listingsWithGeo = await Promise.all(
    initData.map(async (obj) => {
      try {
        const geoRes = await geocodingClient
          .forwardGeocode({
            query: obj.location,
            limit: 1,
          })
          .send();

        const geometry = geoRes.body.features[0]?.geometry || {
          type: 'Point',
          coordinates: [0, 0], // fallback
        };

        return {
          ...obj,
          owner: '68d55a11ee65c1806e201462',
          geometry
        };
      } catch (err) {
        console.error(`❌ Geocoding error for "${obj.title}": ${err.message}`);
        return {
          ...obj,
          owner: '68d55a11ee65c1806e201462',
          geometry: {
            type: 'Point',
            coordinates: [0, 0],
          },
        };
      }
    })
  );

  await Listing.insertMany(listingsWithGeo);
  console.log("✅ Listings inserted successfully");
}

async function run() {
  try {
    await main();      // Wait for DB connection
    await initDB();    // Then insert data
    mongoose.connection.close();
  } catch (err) {
    console.error("🔥 Error:", err);
    mongoose.connection.close();
  }
}

run();
