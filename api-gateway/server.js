const express = require("express");

const app = express();
const PORT = 3000;

const USER_SERVICE_URL = "http://localhost:3001";
const ORDER_SERVICE_URL = "http://localhost:3002";

app.use(express.json());

async function forwardRequest(req, res, targetBaseUrl) {
  try {
    const targetUrl = `${targetBaseUrl}${req.originalUrl}`;
    const requestOptions = {
      method: req.method,
      headers: {
        Accept: req.headers.accept || "application/json",
        "Content-Type": req.headers["content-type"] || "application/json"
      }
    };

    if (req.method !== "GET" && req.method !== "HEAD") {
      requestOptions.body = JSON.stringify(req.body);
    }

    const response = await fetch(targetUrl, requestOptions);
    const contentType = response.headers.get("content-type") || "text/plain";
    const responseBody = await response.text();

    res.status(response.status);
    res.setHeader("Content-Type", contentType);
    return res.send(responseBody);
  } catch (_error) {
    return res.status(503).json({
      message: "Gateway could not reach the target service"
    });
  }
}

app.get("/health", (_req, res) => {
  res.status(200).json({
    service: "api-gateway",
    status: "ok",
    port: PORT
  });
});

app.use("/users", (req, res) => forwardRequest(req, res, USER_SERVICE_URL));
app.use("/orders", (req, res) => forwardRequest(req, res, ORDER_SERVICE_URL));

app.listen(PORT, () => {
  console.log(`API Gateway is running on http://localhost:${PORT}`);
});
