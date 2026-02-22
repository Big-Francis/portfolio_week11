# 🛒 E-commerce Product Catalog API

A production-ready REST API for managing an online store's product inventory, built with **Node.js**, **Express**, and **MongoDB Atlas**.

---

## 🚀 Live Demo

**Base URL:** `https://your-app-name.onrender.com`

> Replace with your actual Render URL after deployment.

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js |
| Framework | Express.js |
| Database | MongoDB Atlas (Mongoose ODM) |
| Validation | Joi + Mongoose validators |
| Config | dotenv |
| Hosting | Render.com |

---

## 📁 Project Structure

```
ecommerce-api/
├── src/
│   ├── config/
│   │   └── db.js              # MongoDB connection
│   ├── controllers/
│   │   └── productController.js  # Route handler logic
│   ├── middleware/
│   │   ├── errorHandler.js    # Global error handler
│   │   └── validate.js        # Joi validation middleware
│   ├── models/
│   │   └── Product.js         # Mongoose schema & model
│   ├── routes/
│   │   └── productRoutes.js   # Express route definitions
│   └── index.js               # App entry point
├── .env.example               # Environment variable template
├── .gitignore
├── package.json
└── README.md
```

---

## ⚙️ Local Setup

### Prerequisites
- Node.js v18+
- A free [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) account

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/ecommerce-product-catalog-api.git
cd ecommerce-product-catalog-api
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

```bash
cp .env.example .env
```

Edit `.env` with your values:

```env
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/ecommerce?retryWrites=true&w=majority
NODE_ENV=development
```

### 4. Start the server

```bash
# Development (with auto-restart)
npm run dev

# Production
npm start
```

Server will run at `http://localhost:5000`

---

## 📦 Data Model

```js
{
  name:        String,   // required, indexed for search
  price:       Number,   // required, min: 0
  description: String,   // optional
  category:    String,   // required — see valid values below
  inStock:     Boolean,  // default: true
  createdAt:   Date,     // auto-generated
  updatedAt:   Date      // auto-generated
}
```

**Valid categories:** `Electronics`, `Clothing`, `Books`, `Home & Garden`, `Sports`, `Toys`, `Food & Beverage`, `Health & Beauty`, `Automotive`, `Other`

---

## 📡 API Reference

### Base URL
```
http://localhost:5000/api
```

---

### POST `/api/products` — Create a Product

**Request Body:**
```json
{
  "name": "iPhone 15 Pro",
  "price": 999.99,
  "description": "Apple's flagship smartphone with titanium design",
  "category": "Electronics",
  "inStock": true
}
```

**Response `201 Created`:**
```json
{
  "success": true,
  "message": "Product created successfully",
  "data": {
    "_id": "64f1a2b3c4d5e6f7a8b9c0d1",
    "name": "iPhone 15 Pro",
    "price": 999.99,
    "description": "Apple's flagship smartphone with titanium design",
    "category": "Electronics",
    "inStock": true,
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-15T10:30:00.000Z"
  }
}
```

---

### GET `/api/products` — List Products

Supports **pagination**, **sorting**, **search**, and **filtering**.

**Query Parameters:**

| Parameter | Type | Description | Example |
|---|---|---|---|
| `page` | Number | Page number (default: 1) | `?page=2` |
| `limit` | Number | Results per page (default: 10, max: 100) | `?limit=5` |
| `sort` | String | Field to sort by. Prefix with `-` for descending | `?sort=price` or `?sort=-price` |
| `search` | String | Full-text search across name & description | `?search=laptop` |
| `name` | String | Alias for `search` | `?name=phone` |
| `category` | String | Filter by category | `?category=Electronics` |
| `inStock` | Boolean | Filter by availability | `?inStock=true` |
| `minPrice` | Number | Minimum price filter | `?minPrice=100` |
| `maxPrice` | Number | Maximum price filter | `?maxPrice=500` |

#### Examples

**Pagination:**
```
GET /api/products?page=1&limit=10
GET /api/products?page=2&limit=5
```

**Sorting:**
```
GET /api/products?sort=price          # Lowest price first
GET /api/products?sort=-price         # Highest price first
GET /api/products?sort=name           # Alphabetical A-Z
GET /api/products?sort=-createdAt     # Newest first
```

**Search:**
```
GET /api/products?search=laptop
GET /api/products?search=wireless+headphones
```

**Filter by category:**
```
GET /api/products?category=Electronics
GET /api/products?category=Clothing
```

**Combined (recommended for real use):**
```
GET /api/products?search=phone&category=Electronics&sort=price&page=1&limit=5
GET /api/products?category=Electronics&inStock=true&sort=-price&page=1&limit=10
GET /api/products?minPrice=50&maxPrice=500&sort=price&page=1&limit=20
```

**Response `200 OK`:**
```json
{
  "success": true,
  "data": [ /* array of products */ ],
  "pagination": {
    "totalProducts": 47,
    "totalPages": 5,
    "currentPage": 1,
    "limit": 10,
    "hasNextPage": true,
    "hasPrevPage": false
  }
}
```

---

### GET `/api/products/:id` — Get Single Product

```
GET /api/products/64f1a2b3c4d5e6f7a8b9c0d1
```

**Response `200 OK`:**
```json
{
  "success": true,
  "data": {
    "_id": "64f1a2b3c4d5e6f7a8b9c0d1",
    "name": "iPhone 15 Pro",
    "price": 999.99,
    "category": "Electronics",
    "inStock": true,
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-15T10:30:00.000Z"
  }
}
```

**Response `404 Not Found`:**
```json
{
  "success": false,
  "message": "Product not found with id: 64f1a2b3c4d5e6f7a8b9c0d1"
}
```

---

### PUT `/api/products/:id` — Update a Product

```
PUT /api/products/64f1a2b3c4d5e6f7a8b9c0d1
```

**Request Body** (all fields optional):
```json
{
  "price": 899.99,
  "inStock": false
}
```

**Response `200 OK`:**
```json
{
  "success": true,
  "message": "Product updated successfully",
  "data": { /* updated product */ }
}
```

---

### DELETE `/api/products/:id` — Delete a Product

```
DELETE /api/products/64f1a2b3c4d5e6f7a8b9c0d1
```

**Response `200 OK`:**
```json
{
  "success": true,
  "message": "Product deleted successfully",
  "data": null
}
```

---

## ⚠️ Error Responses

All errors follow a consistent format:

```json
{
  "success": false,
  "message": "Descriptive error message",
  "errors": ["Field-level error 1", "Field-level error 2"]
}
```

| Status Code | Meaning |
|---|---|
| `200` | Success |
| `201` | Resource created |
| `400` | Bad request / Validation error |
| `404` | Resource not found |
| `500` | Internal server error |

---

## ☁️ Deployment on Render.com

1. Push your code to a GitHub repository.
2. Go to [render.com](https://render.com) and create a **New Web Service**.
3. Connect your GitHub repository.
4. Set the following:
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
5. Add environment variables in the Render dashboard:
   - `MONGODB_URI` — your MongoDB Atlas connection string
   - `NODE_ENV` — `production`
6. Deploy! Your API will be live at `https://your-app-name.onrender.com`.

---

## 🧪 Testing with cURL

```bash
# Create a product
curl -X POST https://your-app.onrender.com/api/products \
  -H "Content-Type: application/json" \
  -d '{"name":"MacBook Pro","price":1999,"category":"Electronics","inStock":true}'

# Get all products with pagination and sort
curl "https://your-app.onrender.com/api/products?page=1&limit=5&sort=price"

# Search for products
curl "https://your-app.onrender.com/api/products?search=laptop&category=Electronics"

# Update a product
curl -X PUT https://your-app.onrender.com/api/products/PRODUCT_ID \
  -H "Content-Type: application/json" \
  -d '{"price":1799,"inStock":false}'

# Delete a product
curl -X DELETE https://your-app.onrender.com/api/products/PRODUCT_ID
```

---

## 👥 Group 2 — BeTechified Advanced Class
