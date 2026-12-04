// One-off: give existing users the currency of the country they signed up with.
// Only changes users who are still on the default USD (or have no currency).
// Run from the backend folder:  node scripts/setCurrencyFromCountry.js
import "dotenv/config";
import mongoose from "mongoose";
import connectDB from "../src/config/db.js";
import User from "../src/models/UserModel.js";
import { currencyForCountry } from "../src/utils/countryCurrency.js";

const run = async () => {
  await connectDB();

  const users = await User.find({
    country: { $nin: [null, ""] },
    $or: [{ currency: "USD" }, { currency: { $exists: false } }, { currency: null }],
  }).select("_id country currency");

  let updated = 0;
  for (const u of users) {
    const code = currencyForCountry(u.country);
    if (code !== (u.currency || "USD")) {
      await User.updateOne({ _id: u._id }, { $set: { currency: code } });
      updated++;
    }
  }

  console.log(`Checked ${users.length} users, updated ${updated}.`);
  await mongoose.disconnect();
  process.exit(0);
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});