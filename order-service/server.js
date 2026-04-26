const express = require("express");
const { connectToDatabase, getDatabase, seedOrders } = require("./db");

const app = express();
const PORT = 3002;
const USER_SERVICE_URL = "http://localhost:3001";

app.get("/health", (_req, res) => {
  res.status(200).json({
    service: "order-service",
    status: "ok",
    port: PORT
  });
});

async function fetchUserById(userId) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3000);

  try {
    const response = await fetch(`${USER_SERVICE_URL}/users/${userId}`, {
      signal: controller.signal
    });

    if (!response.ok) {
      if (response.status === 404) {
        return {
          status: 404,
          body: { message: "User not found in User Service" }
        };
      }

      return {
        status: 502,
        body: { message: "User Service returned an unexpected response" }
      };
    }

    const user = await response.json();

    return {
      status: 200,
      body: user
    };
  } catch (error) {
    const message =
      error.name === "AbortError"
        ? "User Service request timed out"
        : "User Service is unavailable";

    return {
      status: 503,
      body: { message }
    };
  } finally {
    clearTimeout(timeout);
  }
}

app.get("/orders/:id", async (req, res) => {
  const ordersCollection = getDatabase().collection("orders");
  const order = await ordersCollection.findOne({ id: req.params.id });

  if (!order) {
    return res.status(404).json({
      message: "Order not found"
    });
  }

  const userResponse = await fetchUserById(order.userId);

  if (userResponse.status !== 200) {
    return res.status(userResponse.status).json({
      message: "Could not fetch user details for this order",
      error: userResponse.body.message,
      order
    });
  }

  return res.status(200).json({
    order,
    user: userResponse.body
  });
});

async function startServer() {
  try {
    await connectToDatabase();
    await seedOrders();

    app.listen(PORT, () => {
      console.log(`Order Service is running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start Order Service:", error.message);
    process.exit(1);
  }
}

startServer();
