# Authentication Module

## 📌 Overview

This module adds a complete authentication system to the Transactions API (personal finance tracker) built in the previous session. It uses **JWT (JSON Web Tokens)** for stateless authentication and **bcryptjs** for secure password hashing.

Every transaction in the system is now tied to the logged-in user, and all transaction routes are protected — a user must be authenticated to create, view, update, or delete their transactions.

---

## 👤 User Roles

This project uses a single primary role with an optional admin role for future extensibility:

- **user** (default) — can sign up, log in, and manage their own transactions.
- **admin** — reserved for future features (e.g. managing all users' data). Not required by any route currently, but supported in the User model's `role` field.

### User Model Fields
| Field | Type | Notes |
|---|---|---|
| name | String | required |
| email | String | required, unique |
| password | String | required, hashed with bcrypt, never returned in responses |
| phone | String | optional |
| role | String | `user` or `admin`, defaults to `user` |
| photo | String | optional, reserved for future profile picture upload |

---

## 🔑 Routes

### 1. Register a new user
**POST** `/api/auth/signup`

Registers a new user, hashes their password, and returns a JWT token along with the created user's data (excluding the password).

Example request body: name, email, password, and phone.

Example response: a success status, a JWT token, and the created user object.

---

### 2. Login
**POST** `/api/auth/login`

Verifies the provided email and password against the stored (hashed) password. Returns a new JWT token on success.

Example request body: email and password.

- On success: returns status 200, a token, and the user's data.
- On failure (wrong email or password): returns status 401 with an error message. No token is issued.

---

### 3. Get logged-in user's profile (Protected Route example)
**GET** `/api/auth/profile`

Requires a valid JWT token sent in the request headers. Returns the currently logged-in user's data.

**Required header:**
```
Authorization: Bearer <your_token_here>
```

- Valid token → returns status 200 with the user's data.
- Missing token → returns status 401 ("You are not logged in").
- Invalid/expired token → returns status 401 ("Invalid or expired token").

---

### 4. Transactions routes (now protected)
All routes under `/api/transactions` (create, get all, get by id, update, delete, monthly report) now require the same `Authorization: Bearer <token>` header. Each user can only see and manage their own transactions — transactions are automatically linked to the logged-in user on creation.

---

## 🛡️ How Route Protection Works

A custom `protect` middleware is applied to private routes. It:
1. Extracts the token from the `Authorization` header (expects the format `Bearer <token>`).
2. Verifies the token's signature and expiration using the app's JWT secret.
3. Looks up the user associated with the token to confirm they still exist.
4. Attaches the authenticated user to `req.user` so it's available in the next controller.
5. Rejects the request with a 401 status if any step fails.

---

## ⚙️ How to Run the Project Locally

1. **Clone the repository**
   ```bash
   git clone <repository_url>
   cd <project_folder>
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Create a `.env` file** in the project root with the following variables:
   ```
   PORT=3002
   MONGO_URI=<your_mongodb_connection_string>
   JWT_SECRET=<a_long_random_secret_string>
   JWT_EXPIRES_IN=7d
   ```

4. **Make sure an `uploads/` folder exists** in the project root (used for storing uploaded transaction images).

5. **Start the server**
   ```bash
   npm start
   ```
   The server will run on `http://localhost:3002` (or the port specified in `.env`).

6. **Test with Postman**
   - Register a user via `/api/auth/signup` and copy the returned token.
   - Use that token in the `Authorization: Bearer <token>` header for the `/api/auth/profile` route and all `/api/transactions` routes.

---

## 🧪 Testing Summary (Postman)

The following scenarios were tested and verified:
- ✅ Successful signup with a returned JWT token
- ✅ Successful login with correct credentials
- ✅ Failed login with incorrect credentials (returns a proper error, no token issued)
- ✅ Accessing the protected `/profile` route with a valid token
- ✅ Accessing the protected `/profile` route without a token (rejected with 401)

Screenshots of each test are included in the `screenshots/` folder.

---

## 📁 Project Structure

```
project-root/
├── config/
│   └── db-connect.js
├── controllers/
│   ├── auth-controllers.js
│   └── transaction-controllers.js
├── middlewares/
│   ├── protect.js
│   └── upload.js
├── models/
│   ├── user-model.js
│   └── transaction-model.js
├── routes/
│   ├── auth-routes.js
│   └── transaction-routes.js
├── uploads/
├── screenshots/
├── .env
├── .gitignore
├── index.js
├── package.json
└── README.md
```
