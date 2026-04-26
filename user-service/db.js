const { MongoClient } = require("mongodb");

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017";
const DB_NAME = process.env.USER_DB_NAME || "user_service_db";

let client;
let db;

async function connectToDatabase() {
  if (db) {
    return db;
  }

  client = new MongoClient(MONGODB_URI);
  await client.connect();
  db = client.db(DB_NAME);

  await db.collection("users").createIndex({ id: 1 }, { unique: true });

  return db;
}

async function seedUsers() {
  const database = await connectToDatabase();
  const usersCollection = database.collection("users");

  const existingUsers = await usersCollection.countDocuments();

  if (existingUsers === 0) {
    await usersCollection.insertMany([
      { id: "1", name: "Alice", email: "alice@example.com" },
      { id: "2", name: "Bob", email: "bob@example.com" }
    ]);
  }
}

function getDatabase() {
  if (!db) {
    throw new Error("Database connection has not been initialized");
  }

  return db;
}

module.exports = {
  connectToDatabase,
  seedUsers,
  getDatabase
};
