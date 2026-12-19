
const mongoose = require("mongoose");
require("dotenv").config();

const Area = require("../models/Area");

const areas = [
  { name: "Puducherry Town", slug: "puducherry-town", displayOrder: 1 },
  { name: "Lawspet", slug: "lawspet", displayOrder: 2 },
  { name: "Muthialpet", slug: "muthialpet", displayOrder: 3 },
  { name: "Mudaliarpet", slug: "mudaliarpet", displayOrder: 4 },
  { name: "Villianur", slug: "villianur", displayOrder: 5 },
  { name: "Ariyankuppam", slug: "ariyankuppam", displayOrder: 6 },
  { name: "Thattanchavady", slug: "thattanchavady", displayOrder: 7 },
  { name: "Oulgaret", slug: "oulgaret", displayOrder: 8 },
  { name: "Reddiarpalayam", slug: "reddiarpalayam", displayOrder: 9 },
  { name: "Kombakkam", slug: "kombakkam", displayOrder: 10 },
  { name: "Abishekapakkam", slug: "abishekapakkam", displayOrder: 11 },
  { name: "Auroville Road Area", slug: "auroville-road-area", displayOrder: 12 },
];

const seedAreas = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    for (const area of areas) {
      await Area.updateOne(
        { slug: area.slug },
        { $set: area },
        { upsert: true }
      );
    }

    console.log("Service areas seeded successfully.");

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error("Area seeding failed:", error.message);
    await mongoose.disconnect();
    process.exit(1);
  }
};

seedAreas();
