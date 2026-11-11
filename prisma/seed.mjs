// Seed script: upserts the FIRST_ADMIN_EMAIL user with role ADMIN.
// Uses the raw MongoDB driver so it works regardless of Prisma client generation.
//
// Usage: FIRST_ADMIN_EMAIL=admin@example.com node prisma/seed.mjs
//        (reads DATABASE_URL and FIRST_ADMIN_EMAIL from .env)

import { MongoClient, ObjectId } from "mongodb";
import { config } from "dotenv";

config(); // load .env

const uri = process.env.DATABASE_URL;
const adminEmail = process.env.FIRST_ADMIN_EMAIL?.toLowerCase().trim();

if (!uri) {
  console.error("DATABASE_URL is not set");
  process.exit(1);
}
if (!adminEmail) {
  console.error("FIRST_ADMIN_EMAIL is not set — nothing to seed");
  process.exit(1);
}

const client = new MongoClient(uri);

try {
  await client.connect();
  const dbName = new URL(uri.replace("mongodb+srv://", "https://").replace("mongodb://", "https://"))
    .pathname.replace(/^\//, "")
    .split("?")[0];
  const db = client.db(dbName || undefined);
  const users = db.collection("User");

  const existing = await users.findOne({ email: adminEmail });
  if (existing) {
    if (existing.role !== "ADMIN") {
      await users.updateOne({ _id: existing._id }, { $set: { role: "ADMIN" } });
      console.log(`Promoted existing user ${adminEmail} to ADMIN`);
    } else {
      console.log(`${adminEmail} is already an ADMIN`);
    }
  } else {
    await users.insertOne({
      _id: new ObjectId(),
      email: adminEmail,
      name: adminEmail.split("@")[0],
      role: "ADMIN",
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    console.log(`Created ADMIN user ${adminEmail} — sign in with Google or email/password`);
  }
} catch (error) {
  console.error("Seed failed:", error.message);
  process.exit(1);
} finally {
  await client.close();
}
