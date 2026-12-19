
require("dotenv").config();

const mongoose = require("mongoose");
const Category = require("../src/models/Category");

const categories = [
  {
    name: "Electrical Services",
    slug: "electrical-services",
    description: "Electrical installation, repair and maintenance services.",
    icon: "zap",
    displayOrder: 1,
  },
  {
    name: "Plumbing Services",
    slug: "plumbing-services",
    description: "Water supply, pipe repair and plumbing services.",
    icon: "wrench",
    displayOrder: 2,
  },
  {
    name: "Painting Services",
    slug: "painting-services",
    description: "Interior and exterior painting services.",
    icon: "paintbrush",
    displayOrder: 3,
  },
  {
    name: "Cleaning Services",
    slug: "cleaning-services",
    description: "Home and commercial cleaning services.",
    icon: "sparkles",
    displayOrder: 4,
  },
  {
    name: "Construction Services",
    slug: "construction-services",
    description: "Building, renovation and construction services.",
    icon: "building",
    displayOrder: 5,
  },
  {
    name: "Gardening Services",
    slug: "gardening-services",
    description: "Garden maintenance and landscaping services.",
    icon: "flower-2",
    displayOrder: 6,
  },
  {
    name: "Home Maintenance",
    slug: "home-maintenance",
    description: "General household repair and maintenance services.",
    icon: "house",
    displayOrder: 7,
  },
  {
    name: "Cooking Services",
    slug: "cooking-services",
    description: "Home cooking and food preparation services.",
    icon: "chef-hat",
    displayOrder: 8,
  },
];

const seedTestCategories = async () => {
  try {
    if (!process.env.MONGO_TEST_URI) {
      throw new Error("MONGO_TEST_URI is not configured.");
    }

    await mongoose.connect(process.env.MONGO_TEST_URI);

    for (const category of categories) {
      await Category.updateOne(
        { slug: category.slug },
        { $set: category },
        { upsert: true }
      );
    }

    console.log("Test categories seeded successfully.");
  } catch (error) {
    console.error("Test category seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedTestCategories();
