const { MongoClient } = require("mongodb");

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017";
const DB_NAME = process.env.ORDER_DB_NAME || "order_service_db";

let client;
let db;

async function connectToDatabase() {
  if (db) {
    return db;
  }

  client = new MongoClient(MONGODB_URI);
  await client.connect();
  db = client.db(DB_NAME);

  await db.collection("orders").createIndex({ id: 1 }, { unique: true });

  return db;
}

async function seedOrders() {
  const database = await connectToDatabase();
  const ordersCollection = database.collection("orders");

  const existingOrders = await ordersCollection.countDocuments();

  if (existingOrders === 0) {
    await ordersCollection.insertMany([
      { id: "101", item: "Keyboard", quantity: 1, userId: "1" },
      { id: "102", item: "Mouse", quantity: 2, userId: "2" }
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
  seedOrders,
  getDatabase
};
