const express = require("express");
const router = express.Router(); 
const Listing = require("../models/listing.js");
const wrapAsync = require("../utils/wrapAsync");
const mongoose = require("mongoose");
const {isLoggedIn, isOwner, validateListing} = require("../middleware.js");
const listingController = require("../controllers/listings.js");
const multer  = require('multer')
const {storage} = require("../cloudConfig.js");
const upload = multer({ storage });



router.route("/")
    .get(wrapAsync(listingController.index))                        //index route
    .post(isLoggedIn, upload.single('listing[image][url]'), validateListing, wrapAsync(listingController.createListing));  //create route

//create new route
router.get("/new", isLoggedIn, listingController.renderNewForm);    //show route

router.route("/:id")
    .get(wrapAsync(listingController.showListing))
    .put(isLoggedIn, isOwner, upload.single('listing[image][url]'), validateListing, wrapAsync(listingController.updateListing))   //update route
    .delete(isLoggedIn, isOwner, wrapAsync(listingController.destroyListing))            //delete route

//edit route
router.get("/:id/edit", isLoggedIn, isOwner, wrapAsync(listingController.renderEditForm));

module.exports = router;

