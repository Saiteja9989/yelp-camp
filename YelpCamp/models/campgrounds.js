const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const campgroundSchema = new Schema({
    title: String,
    image: String,
    description:String,
    price: Number,
    description: String,
    location:String
})

module.exports = mongoose.model("Campground", campgroundSchema);