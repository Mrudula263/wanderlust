const mongoose = require("mongoose");
const initData = require("./data.js");
const Listing = require("../models/listing.js");
require('dotenv').config({ quiet: true });

const mbxGeoCoding = require('@mapbox/mapbox-sdk/services/geoCoding');
const mapToken = process.env.MAP_TOKEN;
const geocodingClient = mbxGeoCoding({ accessToken: mapToken });

const MONGO_URL = process.env.MONGO_URL;

main()
.then(() => {
  console.log("connect to DB");
  initDB();
})
.catch((err) => {
  console.log(err);
});

async function main() {
  await mongoose.connect(MONGO_URL);
}

const initDB = async () => {
  await Listing.deleteMany({});

  for (let obj of initData.data) {
    let response = await geocodingClient.forwardGeocode({
      query: obj.location,
      limit: 1
    }).send();

    obj.owner = "6a506d9e4505c46c0e446fff";
    obj.geometry = response.body.features[0].geometry;
    obj.images = [{ url: obj.image.url, filename: obj.image.filename }];
    delete obj.image;

    await Listing.create(obj);
  }

  console.log("Data was initialized");
};