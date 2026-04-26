const express = require("express");
const { connectToDatabase, getDatabase, seedUsers } = require("./db");

const app = express();
const PORT = 3001;

app.get("/health", (_req, res) => {
  res.status(200).json({
    service: "user-service",
    status: "ok",
    port: PORT
  });
});

app.get("/users/:id", async (req, res) => {
  const usersCollection = getDatabase().collection("users");
  const user = await usersCollection.findOne({ id: req.params.id });

  if (!user) {
    return res.status(404).json({
      message: "User not found"
    });
  }

  return res.status(200).json(user);
});

async function startServer() {
  try {
    await connectToDatabase();
    await seedUsers();

    app.listen(PORT, () => {
      console.log(`User Service is running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start User Service:", error.message);
    process.exit(1);
  }
}

startServer();
