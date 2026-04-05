# 🐦 Chirpy API — Production-Ready Backend System

Chirpy is a production-style backend API for a social posting platform built with **Node.js**, **TypeScript**, and **PostgreSQL**.
It includes authentication, refresh tokens, webhook handling, and a clean modular architecture.

---

## 🚀 Features

### 🔐 Authentication & Security

* JWT-based authentication (Access Tokens)
* Refresh token system (revocation + expiration)
* Password hashing using Argon2
* API key protection for webhooks

---

### 👤 User Management

* Register / login users
* Update user credentials
* Role/flag support (e.g., Chirpy Red)

---

### 🐦 Chirp System

* Create / read / delete chirps
* Filter by author
* Content moderation system

---

### 🔗 Webhooks

* Secure webhook endpoint
* API key validation
* Handles external events (`user.upgraded`)

---

### 📊 Monitoring

* Request logging
* Metrics counter
* Admin dashboard
* Health check endpoint

---

## 🏗️ Tech Stack

* Node.js + TypeScript
* Express.js
* PostgreSQL
* Drizzle ORM
* JWT Authentication
* Vitest (Testing)

---

## 📡 API Endpoints

### Auth

* POST `/api/users`
* POST `/api/login`
* POST `/api/refresh`
* POST `/api/revoke`

### Users

* PUT `/api/users`

### Chirps

* POST `/api/chirps`
* GET `/api/chirps`
* GET `/api/chirps/:id`
* DELETE `/api/chirps/:id`

### Webhooks

* POST `/api/polka/webhooks`

### System

* GET `/api/healthz`
* GET `/admin/metrics`
* POST `/admin/reset`

---

## 🔐 Authentication Flow

1. Login → returns JWT + Refresh Token
2. Access protected routes using:

   ```
   Authorization: Bearer <token>
   ```
3. Refresh token generates new access tokens
4. Tokens can be revoked for security

---

## 🗄️ Database Layer

* Drizzle ORM used for type-safe queries
* Modular data access layer (Users / Chirps / Tokens)
* PostgreSQL as main database

---

## 🔁 Refresh Token System

* Stored in database
* Supports revocation
* Used for session continuation

---

## 🧪 Testing

* Vitest for unit testing
* Covers auth, JWT, and password hashing
* Edge-case validation included

---

## ⚙️ Scripts

```bash
npm run build     # Build project
npm run dev       # Run development server
npm start         # Run production build
npm test          # Run tests
npm run generate  # Generate migrations
npm run migrate   # Apply migrations
```

---

## 🔐 Environment Variables

```env
DB_URL=your_database_url
JWT_SECRET=your_secret
POLKA_KEY=your_api_key
PLATFORM=dev
```

---

## 🚀 Future Improvements

* Pagination system
* Rate limiting
* Role-based access control
* Docker support
* Redis caching

---

## 👩‍💻 Author

Dania Haija
Backend Developer 🚀
