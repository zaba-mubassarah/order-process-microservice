# Simple Node.js Microservices

This project contains two independent Express-based microservices:

- `user-service` running on port `3001`
- `order-service` running on port `3002`
- `api-gateway` running on port `3000`

Each service owns its own MongoDB database:

- `user-service` -> `user_service_db`
- `order-service` -> `order_service_db`

## Run the User Service

```powershell
cd user-service
npm install
npm start
```

Optional environment variables:

```powershell
$env:MONGODB_URI="mongodb://127.0.0.1:27017"
$env:USER_DB_NAME="user_service_db"
```

Health check:

```powershell
http://localhost:3001/health
```

## Run the Order Service

Open a second terminal:

```powershell
cd order-service
npm install
npm start
```

Optional environment variables:

```powershell
$env:MONGODB_URI="mongodb://127.0.0.1:27017"
$env:ORDER_DB_NAME="order_service_db"
```

Health check:

```powershell
http://localhost:3002/health
```

## Run the API Gateway

Open a third terminal:

```powershell
cd api-gateway
npm install
npm start
```

Gateway health check:

```powershell
http://localhost:3000/health
```

Gateway routes:

- `http://localhost:3000/users/1` forwards to User Service
- `http://localhost:3000/orders/101` forwards to Order Service

## Test the Services

After both are running, visit:

- `http://localhost:3001/health`
- `http://localhost:3002/health`
- `http://localhost:3000/health`
