
require("dotenv").config({ quiet: true });

const mongoose = require("mongoose");
const Area = require("../src/models/Area");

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

const seedTestAreas = async () => {
  try {
    if (!process.env.MONGO_TEST_URI) {
      throw new Error("MONGO_TEST_URI is not configured.");
    }

    await mongoose.connect(process.env.MONGO_TEST_URI);

    for (const area of areas) {
      await Area.updateOne(
        { slug: area.slug },
        { $set: area },
        { upsert: true }
      );
    }

    console.log("Test areas seeded successfully.");
  } catch (error) {
    console.error("Test area seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedTestAreas();
