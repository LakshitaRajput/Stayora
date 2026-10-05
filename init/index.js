// const mongoose = require("mongoose");
// const initData = require("./data.js");
// const Listing = require("../models/listing.js");

// main()
//     .then(() => {
//         console.log("connected to db");
//     })
//     .catch(err => {console.log(err)});

// async function main(){
//     await mongoose.connect("mongodb://127.0.0.1:27017/stayora");
// }

// const initDB = async() => {
//     await Listing.deleteMany({});
//     initData.data = initData.data.map((obj) => ({...obj, owner: '6a9fd9e75f6b94d2eb5c4653'}));
//     await Listing.insertMany(initData.data);
//     console.log("data was initialized");
// }
// initDB();
require("dotenv").config();

const mongoose = require("mongoose");
const initData = require("./data.js");
const Listing = require("../models/listing.js");
const User = require("../models/user.js");

const mbxGeocoding = require("@mapbox/mapbox-sdk/services/geocoding");

const MONGO_URL = "mongodb://127.0.0.1:27017/stayora";

const mapToken = process.env.MAP_TOKEN;

const geocodingClient = mbxGeocoding({
    accessToken: mapToken
});


async function main() {
    await mongoose.connect(MONGO_URL);
    console.log("connected to db");
}


const initDB = async () => {

    // Delete existing listings
    await Listing.deleteMany({});

    // Test users
    const userData = [
        {
            username: "demon_salvatore",
            password: "demon123",
            email: "demon@test.com"
        },
        {
            username: "emily_cooper",
            password: "emily123",
            email: "emily@test.com"
        },
        {
            username: "john_doe",
            password: "john123",
            email: "john@test.com"
        }
    ];

    const users = [];


    // Create users if they don't already exist
    for (let data of userData) {

        let user = await User.findOne({
            username: data.username
        });

        if (!user) {

            user = await User.register(
                new User({
                    username: data.username,
                    email: data.email
                }),
                data.password
            );

            console.log(`Created user: ${data.username}`);
        } 
        else {
            console.log(`User already exists: ${data.username}`);
        }

        users.push(user);
    }


    // Create listings with owner + geometry
    const listings = [];

    for (let i = 0; i < initData.data.length; i++) {

        const listing = initData.data[i];

        console.log(`Geocoding: ${listing.location}`);

        const response = await geocodingClient.forwardGeocode({
            query: listing.location,
            limit: 1
        }).send();


        // Make sure Mapbox returned a location
        if (!response.body.features.length) {
            console.log(`Could not find location: ${listing.location}`);
            continue;
        }


        const geometry = response.body.features[0].geometry;


        listings.push({
            ...listing,

            // Assign owner
            owner: users[i % users.length]._id,

            // Add Mapbox geometry
            geometry: geometry
        });
    }


    // Insert all listings
    await Listing.insertMany(listings);


    console.log("--------------------------------");
    console.log("DATA INITIALIZED SUCCESSFULLY");
    console.log("--------------------------------");

    console.log(`Listings inserted: ${listings.length}`);

    console.log("--------------------------------");
    console.log("TEST USERS");
    console.log("--------------------------------");

    users.forEach(user => {
        console.log(`Username: ${user.username}`);
        console.log(`Email: ${user.email}`);
        console.log("--------------------------------");
    });


    await mongoose.connection.close();

    console.log("Database connection closed.");
};


// Connect to DB first, then initialize
main()
    .then(initDB)
    .catch(err => {
        console.log(err);
    });