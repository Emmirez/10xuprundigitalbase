// One-off: set any NEGATIVE coin balance back to 0.
//
// Run from the backend folder:
//   node scripts/resetNegativeBalances.js casparrow01@gmail.com        → report only
//   node scripts/resetNegativeBalances.js casparrow01@gmail.com --fix  → reset to 0
//   node scripts/resetNegativeBalances.js --all                         → report every user
//   node scripts/resetNegativeBalances.js --all --fix                   → reset every user
import "dotenv/config";
import mongoose from "mongoose";
import connectDB from "../src/config/db.js";
import User from "../src/models/UserModel.js";
import Transaction from "../src/models/TransactionModel.js";

const args = process.argv.slice(2);
const FIX = args.includes("--fix");
const ALL = args.includes("--all");
const email = args.find((a) => !a.startsWith("--"));

const run = async () => {
  if (!ALL && !email) {
    console.log("Give a user email, or --all. Example:");
    console.log("  node scripts/resetNegativeBalances.js casparrow01@gmail.com");
    process.exit(1);
  }

  await connectDB();

  const query = ALL ? {} : { email: email.toLowerCase().trim() };
  const users = await User.find(query).select("firstName lastName email wallet");
  if (!users.length) {
    console.log("No user found.");
    return mongoose.disconnect();
  }

  let changed = 0;
  for (const u of users) {
    const balances = u.wallet?.balances || {};
    const coins = Object.keys(balances.toObject ? balances.toObject() : balances);
    const negative = coins.filter((c) => Number(balances[c]) < 0);
    if (!negative.length) {
      if (!ALL) console.log(`${u.email}: no negative balances. Nothing to do.`);
      continue;
    }

    console.log(`\n${u.firstName} ${u.lastName} <${u.email}>`);
    negative.forEach((c) => console.log(`  ${c}: ${balances[c]}  →  0`));

    // Show the last admin adjustments so you can see what caused it
    const recent = await Transaction.find({
      user: u._id,
      note: { $regex: "admin", $options: "i" },
    })
      .sort({ createdAt: -1 })
      .limit(5)
      .lean();
    if (recent.length) {
      console.log("  Recent admin adjustments:");
      recent.forEach((t) =>
        console.log(
          `    ${new Date(t.createdAt).toISOString()} | ${t.type} | ${t.amount} ${t.currency} | ${t.note}`,
        ),
      );
    }

    if (!FIX) continue;

    negative.forEach((c) => {
      balances[c] = 0;
    });
    // Recalculate the total, same way the admin adjust does
    const total = coins.reduce((sum, c) => sum + (Number(balances[c]) || 0), 0);
    u.wallet.balance = Math.max(0, parseFloat(total.toFixed(8)));
    u.markModified("wallet");
    await u.save({ validateBeforeSave: false });
    changed++;
    console.log("  ✓ Reset done");
  }

  console.log(
    FIX
      ? `\nFinished. ${changed} user(s) fixed.\n`
      : "\nReport only. Add --fix to reset these balances to 0.\n",
  );
  return mongoose.disconnect();
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});