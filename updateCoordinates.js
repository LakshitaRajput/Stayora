
require("dotenv").config();

const mongoose = require("mongoose");
const mbxGeocoding = require("@mapbox/mapbox-sdk/services/geocoding");
const Listing = require("./models/listing");

const geocodingClient = mbxGeocoding({
    accessToken: process.env.MAP_TOKEN
});

async function updateCoordinates() {
    try {
        // Connect to your local MongoDB database
        await mongoose.connect("mongodb://127.0.0.1:27017/wanderlust");
        console.log("Database connected");

        // Find listings that don't have valid coordinates
        const listings = await Listing.find({
            $or: [
                { geometry: { $exists: false } },
                { "geometry.coordinates": { $exists: false } },
                { "geometry.coordinates": { $size: 0 } }
            ]
        });

        console.log(`Found ${listings.length} listings to update`);

        let updated = 0;
        let failed = 0;

        for (const listing of listings) {
            try {
                const response = await geocodingClient.forwardGeocode({
                    query: `${listing.location}, ${listing.country}`,
                    limit: 1
                }).send();

                const feature = response.body.features[0];

                if (!feature) {
                    console.log(`Location not found: ${listing.location}`);
                    failed++;
                    continue;
                }

                listing.geometry = feature.geometry;
                await listing.save();

                console.log(`Updated: ${listing.title}`);
                console.log("Coordinates:", feature.geometry.coordinates);

                updated++;
            } catch (error) {
                console.error(`Failed: ${listing.title}`, error.message);
                failed++;
            }
        }

        console.log("Migration completed");
        console.log(`Updated: ${updated}`);
        console.log(`Failed: ${failed}`);

    } catch (error) {
        console.error("Migration error:", error);
    } finally {
        await mongoose.disconnect();
        console.log("Database disconnected");
    }
}

updateCoordinates();
