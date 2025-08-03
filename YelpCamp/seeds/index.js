
const Campground = require('../models/campgrounds');
const mongoose = require('mongoose');
const cities = require('./cities');
const {descriptors,places} = require('./seedHelper')

mongoose.connect('mongodb://localhost:27017/yelp-camp')
    .then((data) => {
        console.log("mongoDB connected ~")
    })
    .catch((e) => {
        console.log("error", e);
        
    })


const sample = (arr) => {
    return arr[Math.floor(Math.random() * arr.length)];
}

const seed = async () => {
    await Campground.deleteMany({});
    for (let i = 0; i < 50; i++){
        random1000 = Math.floor(Math.random() * 1000);
        const price = Math.floor(Math.random() * 20) + 10;
        let data=new Campground({
            location: `${cities[random1000].city},${cities[random1000].state}`,
            image: `https://picsum.photos/400?random=${Math.random()}`,
            description: ' Lorem ipsum, dolor sit amet consectetur adipisicing elit. Numquam eveniet adipisci quae vel atque magnam culpa a deleniti id repellat ab quas dignissimos ad vero voluptas iure, dolorum dolor dolores',
            price,
            title: `${sample(descriptors)} ${sample(places)}`
        })
        await data.save();
    }

}

async function exec() {
    await seed();
    mongoose.connection.close();
}

exec();

