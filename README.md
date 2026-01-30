# URL Shortener API

A simple, scalable URL shortener service built with **Node.js, Fastify, and PostgreSQL**.  
This service generates short URLs and redirects them to the original long URLs.

---

## ✨ Features

- Create short URLs from long URLs
- Redirect short URLs to original URLs
- PostgreSQL-backed persistence
- Base62 encoding for compact URLs
- Input validation & open redirect protection
- Stateless API design (easy to scale)

---

## 🏗 Architecture Overview

- **API Layer**: Fastify (REST)
- **Database**: PostgreSQL (hosted on Render)
- **ID Strategy**: Auto-increment ID → Base62 encoding
- **Deployment**: Render Web Service

---

## 🛠 Tech Stack

- Node.js (v18+)
- Fastify
- PostgreSQL
- pg (node-postgres)
- Render (hosting)

---

## 📦 Project Structure
url-shortener-api/
├── server.js
├── db.js
├── package.json
├── README.md

> On Render, `DATABASE_URL` is automatically injected when you link a PostgreSQL instance.

---

## 🚀 Run Locally

### 1. Install dependencies
`bash`

npm install

---
## 📡 API Endpoints

✅ Health Check
GET /health
Response:
'{
  "status": "OK"
}'

---

🔗 Create Short URL
POST /api/urls
- Request body:
'{
  "longUrl": "https://example.com/some/very/long/url"
}'
- Response:
'{
  "code": "bM3",
  "shortUrl": "http://localhost:3000/bM3"
}'

---

🔁 Redirect to Long URL
GET /:code
Example:
GET /bM3

- Response:
HTTP 302 Found
Redirects to the original long URL

- Error response:
'{
  "error": "URL not found"
}'
