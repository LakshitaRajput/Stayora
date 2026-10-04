const mongoose = require("mongoose");
const initData = require("./data.js");
const Listing = require("../models/listing.js");

main()
    .then(() => {
        console.log("connected to db");
    })
    .catch(err => {console.log(err)});

async function main(){
    await mongoose.connect("mongodb://127.0.0.1:27017/wanderlust");
}

const initDB = async() => {
    await Listing.deleteMany({});
    initData.data = initData.data.map((obj) => ({...obj, owner: '6a9fd9e75f6b94d2eb5c4653'}));
    await Listing.insertMany(initData.data);
    console.log("data was initialized");
}
initDB();