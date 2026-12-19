
require("dotenv").config({ quiet: true });

const mongoose = require("mongoose");
const os = require("os");

jest.setTimeout(30000);

beforeAll(async () => {
  if (!process.env.MONGO_TEST_URI) {
    throw new Error("MONGO_TEST_URI is not configured.");
  }

  await mongoose.connect(process.env.MONGO_TEST_URI, {
    runtimeAdapters: {
      os: os,
    },
  });

  console.log("Test MongoDB Connected Successfully");
}, 30000);

afterAll(async () => {
  await mongoose.disconnect();
}, 10000);
