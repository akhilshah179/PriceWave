# 📘 Understanding FluxCart — Complete Project Guide

> **Purpose of this document:** This is a deep-dive reference so you can confidently explain every part of FluxCart in an interview — what each tool is, why it was chosen, how each feature works, and the reasoning behind every architectural decision.

---

## Table of Contents

1. [What Is FluxCart?](#1-what-is-fluxcart)
2. [The Problem It Solves](#2-the-problem-it-solves)
3. [Architecture Overview](#3-architecture-overview)
4. [Backend — Deep Dive](#4-backend--deep-dive)
   - 4.1 [FastAPI](#41-fastapi)
   - 4.2 [SQLAlchemy (Async ORM)](#42-sqlalchemy-async-orm)
   - 4.3 [SQLite + aiosqlite](#43-sqlite--aiosqlite)
   - 4.4 [Redis](#44-redis)
   - 4.5 [Pydantic & pydantic-settings](#45-pydantic--pydantic-settings)
   - 4.6 [JWT Authentication (python-jose)](#46-jwt-authentication-python-jose)
   - 4.7 [Password Hashing (passlib)](#47-password-hashing-passlib)
   - 4.8 [Google OAuth 2.0](#48-google-oauth-20)
   - 4.9 [WebSockets](#49-websockets)
   - 4.10 [Uvicorn](#410-uvicorn)
   - 4.11 [ReportLab (PDF Generation)](#411-reportlab-pdf-generation)
   - 4.12 [HTTPX (Discord Webhooks)](#412-httpx-discord-webhooks)
5. [Machine Learning — Deep Dive](#5-machine-learning--deep-dive)
   - 5.1 [Scikit-Learn & Random Forest](#51-scikit-learn--random-forest)
   - 5.2 [Pandas & NumPy](#52-pandas--numpy)
   - 5.3 [Joblib](#53-joblib)
   - 5.4 [How the Pricing Model Works](#54-how-the-pricing-model-works)
6. [Frontend — Deep Dive](#6-frontend--deep-dive)
   - 6.1 [React 18](#61-react-18)
   - 6.2 [Vite](#62-vite)
   - 6.3 [React Router DOM](#63-react-router-dom)
   - 6.4 [Axios](#64-axios)
   - 6.5 [Recharts](#65-recharts)
   - 6.6 [Lucide React](#66-lucide-react)
   - 6.7 [react-hot-toast](#67-react-hot-toast)
   - 6.8 [@react-oauth/google](#68-react-oauthgoogle)
   - 6.9 [clsx & tailwind-merge](#69-clsx--tailwind-merge)
   - 6.10 [React Context API](#610-react-context-api)
7. [Infrastructure](#7-infrastructure)
   - 7.1 [Docker & Docker Compose](#71-docker--docker-compose)
   - 7.2 [CORS Middleware](#72-cors-middleware)
   - 7.3 [Vite Proxy](#73-vite-proxy)
8. [Project File Structure Explained](#8-project-file-structure-explained)
9. [Database Design Explained](#9-database-design-explained)
10. [API Endpoint Reference](#10-api-endpoint-reference)
11. [Key Design Patterns Used](#11-key-design-patterns-used)
12. [Data Flow Walkthroughs](#12-data-flow-walkthroughs)
13. [Interview Q&A — Common Questions](#13-interview-qa--common-questions)

---

## 1. What Is FluxCart?

FluxCart is an **AI-powered e-commerce platform** with **dynamic pricing**. Unlike traditional e-commerce sites where prices are fixed, FluxCart's prices change **automatically in real-time** based on user behavior and inventory levels — similar to how airlines or ride-sharing apps adjust prices based on demand.

**In one sentence for an interview:**
> "FluxCart is a full-stack e-commerce platform where an ML model analyzes real-time user engagement metrics like clicks and views, combined with inventory levels, to automatically adjust product prices — and those price changes are broadcast live to all connected users via WebSockets."

---

## 2. The Problem It Solves

**Traditional e-commerce problem:** Prices are static. A store manager manually decides prices. If a product suddenly becomes popular, the price doesn't adapt. If a product isn't selling, it sits at the same price.

**FluxCart's solution:**
- **High demand + low stock** → Price goes UP (scarcity pricing, like concert tickets)
- **Low demand + high stock** → Price goes DOWN (clearance, to move inventory)
- **All of this happens automatically** using a Machine Learning model
- **Users see prices change live** on their screen without refreshing (WebSockets)

**Real-world analogy:** Think of Uber's surge pricing. When many people want rides, prices go up. When demand drops, prices normalize. FluxCart does the same for e-commerce products.

---

## 3. Architecture Overview

FluxCart follows a **client-server architecture** with three main layers:

```
┌─────────────────────────────────────────────────────────────┐
│                    FRONTEND (Client)                         │
│  React 18 + Vite + React Router + Recharts                  │
│  Runs in browser at http://localhost:3000                    │
├─────────────────────────────────────────────────────────────┤
│                         ↕ HTTP REST API + WebSocket          │
├─────────────────────────────────────────────────────────────┤
│                    BACKEND (Server)                           │
│  FastAPI + SQLAlchemy + Pricing Engine + WebSocket Manager   │
│  Runs at http://localhost:8000                               │
├─────────────────────────────────────────────────────────────┤
│                    DATA LAYER                                 │
│  SQLite (persistent data) + Redis (real-time counters)       │
│  + ML Model file (.joblib)                                   │
└─────────────────────────────────────────────────────────────┘
```

**Communication patterns:**
1. **REST API (HTTP)** — Frontend sends requests (GET product, POST login) → Backend responds with JSON
2. **WebSocket** — Backend pushes real-time updates (price changes, cart updates) → Frontend receives and updates UI instantly

---

## 4. Backend — Deep Dive

### 4.1 FastAPI

**What it is:**
FastAPI is a modern, high-performance Python web framework for building APIs. Created by Sebastián Ramírez in 2018.

**Why we used it (instead of Flask/Django):**

| Feature | FastAPI | Flask | Django |
|---------|---------|-------|--------|
| **Async support** | ✅ Native (built on Starlette) | ❌ Needs extensions | ❌ Limited |
| **Speed** | One of the fastest Python frameworks | Moderate | Slower |
| **Auto API docs** | ✅ Swagger UI auto-generated at `/docs` | ❌ Manual | ❌ Manual |
| **Data validation** | ✅ Built-in via Pydantic | ❌ Manual | Partial |
| **WebSocket support** | ✅ Native | ❌ Needs Flask-SocketIO | ❌ Needs Channels |
| **Type hints** | ✅ Required, provides IDE support | ❌ Optional | ❌ Optional |
| **Learning curve** | Low | Low | High |

**Key FastAPI concepts used in this project:**

1. **Routers (`APIRouter`)** — Group related endpoints. e.g., all `/auth/*` endpoints in one router, all `/admin/*` in another. Keeps code organized.

2. **Dependency Injection (`Depends()`)** — A powerful pattern where FastAPI automatically provides dependencies to your functions. Examples in our code:
   - `db: AsyncSession = Depends(get_db)` → FastAPI creates a DB session, injects it, and closes it after
   - `user: User = Depends(get_current_user)` → FastAPI reads the JWT token, validates it, queries the user, and injects the user object

3. **Lifespan Events** — Code that runs when the server starts up and shuts down. We use it to:
   - Create database tables on startup
   - Start the background pricing ticker
   - Cancel the ticker on shutdown

4. **Middleware** — Code that runs on every request/response. We use CORS middleware to allow the frontend to access the API.

**How to explain in interview:**
> "I chose FastAPI because it provides native async support which is critical for our WebSocket-based real-time price updates, it has built-in Pydantic validation which eliminates manual input checking, and its dependency injection system let me cleanly separate authentication and database concerns from business logic."

---

### 4.2 SQLAlchemy (Async ORM)

**What it is:**
SQLAlchemy is Python's most popular ORM (Object-Relational Mapper). An ORM lets you interact with a database using Python objects instead of writing raw SQL queries.

**What ORM means:**
- **Without ORM:** `cursor.execute("SELECT * FROM users WHERE email = ?", (email,))`
- **With ORM:** `db.execute(select(User).filter(User.email == email))`

**Why we used it:**

1. **Database abstraction** — If we switch from SQLite to PostgreSQL later, we change ONE line (the connection URL). All queries stay the same.
2. **Async support** — `sqlalchemy[asyncio]` allows non-blocking database queries. While one query is waiting for the database, the server can handle other requests.
3. **Relationship mapping** — `relationship("Product")` on `CartItem` means when we load a cart item, we can access `cart_item.product.name` directly instead of making a separate query.
4. **Migration-friendly** — Schema changes can be tracked and applied systematically.

**Key concepts in our code:**

- **`Base`** — The base class all our models inherit from. It's what connects Python classes to database tables.
- **`Column(Integer, primary_key=True)`** — Defines a table column with its type and constraints.
- **`ForeignKey("users.id")`** — Creates a relationship between tables (e.g., an Event belongs to a User).
- **`relationship("Product")`** — Tells SQLAlchemy how to load related objects.
- **`joinedload()`** — A performance optimization. Instead of making 2 separate queries (get cart items, then get products), it does ONE query with a SQL JOIN.
- **`select()`, `.filter()`, `.order_by()`** — SQLAlchemy's query builder. Translates Python code to SQL.

**How to explain in interview:**
> "I used SQLAlchemy's async extension so database operations don't block the event loop. This is crucial because our background pricing ticker queries all products every 10 seconds, and we can't have that blocking incoming user requests. The ORM also gives us database-agnostic code — the same codebase works with SQLite for development and PostgreSQL for production."

---

### 4.3 SQLite + aiosqlite

**What SQLite is:**
SQLite is a serverless, file-based relational database. The entire database is stored in a single file (`test.db` in our project).

**What aiosqlite is:**
A wrapper that makes SQLite work asynchronously with Python's `asyncio`. Normally SQLite is synchronous (blocking), but `aiosqlite` runs it in a thread pool so it doesn't block the event loop.

**Why we used SQLite (instead of PostgreSQL/MySQL):**

| Feature | SQLite | PostgreSQL |
|---------|--------|------------|
| **Setup required** | None (zero config) | Install server, create database, configure |
| **Portability** | Just copy the `.db` file | Need to export/import |
| **Best for** | Prototypes, hackathons, small-medium apps | Production, large scale |
| **Concurrent writes** | Limited (one writer at a time) | Excellent |
| **Size limit** | ~281 TB (practical limit ~1GB) | Unlimited |

**Why it works for our project:** This is a hackathon project. SQLite gives us a fully functional relational database with zero setup. The `test.db` file is portable — you can copy the entire project and it just works.

**Connection string:** `sqlite+aiosqlite:///./test.db`
- `sqlite` = database type
- `aiosqlite` = async driver
- `///./test.db` = file path (relative to project root)

---

### 4.4 Redis

**What it is:**
Redis (Remote Dictionary Server) is an **in-memory data store**. It stores data in RAM instead of on disk, making it incredibly fast (sub-millisecond reads/writes).

**Why we use it in FluxCart:**
We use Redis to store **click counts and view counts** for each product. These counters are read/written every time a user views or clicks a product, and every 10 seconds by the pricing ticker. This needs to be FAST.

**Why not just use SQLite for counters?**

| Operation | SQLite | Redis |
|-----------|--------|-------|
| Read a counter | ~1-5ms (disk I/O) | ~0.1ms (memory) |
| Increment a counter | ~5-10ms (write + fsync) | ~0.1ms (in-memory) |
| 1000 reads/second | Possible but slow | Trivial |

Redis is roughly **50-100x faster** for simple key-value operations because everything is in memory.

**How we use Redis:**

```
Key: "product:42:clicks"    →  Value: "150"
Key: "product:42:views"     →  Value: "500"
Key: "product:7:clicks"     →  Value: "23"
Key: "product:7:views"      →  Value: "89"
```

- `INCR product:42:clicks` — Atomically increments the click count by 1
- `GET product:42:clicks` — Reads the current click count

**The `redis.asyncio` library:**
We use the async version of the Redis client (`import redis.asyncio as redis`) so Redis operations don't block the FastAPI event loop.

**How to explain in interview:**
> "Redis serves as a high-speed caching layer for user engagement metrics. Every product view and click increments a counter in Redis. The ML pricing engine reads these counters every 10 seconds to calculate new prices. We use Redis instead of the main database because these are high-frequency, low-latency operations — potentially thousands per second — and Redis handles this in sub-millisecond time since it's entirely in-memory."

---

### 4.5 Pydantic & pydantic-settings

**What Pydantic is:**
Pydantic is a data validation library for Python. You define a schema (what shape the data should have), and Pydantic automatically validates incoming data against that schema.

**Why we use it:**

1. **Request validation** — When a user sends `POST /auth/register`, Pydantic checks: Is `email` a valid email? Is `password` present? If not, it returns a clear error automatically.

2. **Response shaping** — `response_model=UserResponse` tells FastAPI to only include `id`, `email`, `name`, `role`, `created_at` in the response. Even if the database model has `hashed_password`, it won't leak to the client.

3. **Type safety** — Pydantic enforces types at runtime. If you send `"abc"` for a `float` field, it throws a validation error.

**Example from our code:**
```python
class UserCreate(BaseModel):
    email: EmailStr       # Must be a valid email format
    password: str         # Must be a string
    role: UserRole = UserRole.USER  # Optional, defaults to USER
```

If someone sends `{"email": "not-an-email", "password": 123}`, Pydantic will reject it with:
```json
{"detail": [{"msg": "value is not a valid email address"}, {"msg": "str type expected"}]}
```

**pydantic-settings:**
An extension that loads settings from environment variables or `.env` files. Our `config.py` uses it to load `SECRET_KEY`, `DATABASE_URL`, `REDIS_URL`. In production, you'd set these as environment variables instead of hardcoding them.

---

### 4.6 JWT Authentication (python-jose)

**What JWT is:**
JWT (JSON Web Token) is a standard for securely transmitting information between parties as a JSON object. It's **digitally signed**, so you can verify it hasn't been tampered with.

**Structure of a JWT:**
```
eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJ1c2VyQGV4YW1wbGUuY29tIiwicm9sZSI6InVzZXIiLCJleHAiOjE2ODk5MzI4MDB9.signature_here
```
Three parts separated by dots:
1. **Header** — Algorithm used (HS256)
2. **Payload** — Data: `{"sub": "user@example.com", "role": "user", "exp": 1689932800}`
3. **Signature** — HMAC of header+payload using the SECRET_KEY

**Why JWT (instead of session-based auth):**

| Feature | JWT (Token-based) | Sessions (Cookie-based) |
|---------|-------------------|------------------------|
| **Server storage** | None (stateless) | Server must store session data |
| **Scalability** | Excellent (any server can verify) | Harder (need shared session store) |
| **Mobile-friendly** | Yes (just send token in header) | Harder (cookies are browser-specific) |
| **Expiration** | Built into the token | Server must track |

**How it works in our project:**

1. User logs in → Backend verifies password → Creates JWT with `{sub: email, role: user/admin, exp: 30min}`
2. Backend sends JWT to frontend
3. Frontend stores JWT in `localStorage`
4. Every subsequent request includes `Authorization: Bearer <token>` header
5. Backend decodes the token, extracts the email, looks up the user → authenticated!

**python-jose:**
The library we use to encode/decode JWTs. It supports multiple algorithms (HS256, RS256, etc.).

**How to explain in interview:**
> "I used JWT for stateless authentication. When a user logs in, the server creates a signed token containing their email and role, with a 30-minute expiration. The frontend stores this in localStorage and sends it with every request. The server verifies the signature without needing to maintain any session state, which makes the system horizontally scalable — any server instance can validate the token."

---

### 4.7 Password Hashing (passlib)

**What it is:**
Passlib is a password hashing library. It takes a plaintext password and converts it into an irreversible hash.

**Why we need it:**
You should **NEVER** store passwords in plain text. If the database is breached, attackers would have everyone's passwords. Instead, we store a hash — a one-way mathematical transformation.

**How it works:**
```
Password: "mypassword123"
Hash: "$pbkdf2-sha256$29000$abc123...xyz789"
```
- You can go from password → hash (hashing)
- You CANNOT go from hash → password (irreversible)
- To verify: hash the input password and compare with stored hash

**Algorithm used: pbkdf2_sha256**
- PBKDF2 = Password-Based Key Derivation Function 2
- Deliberately slow (29,000 iterations) — makes brute-force attacks impractical
- Uses salt (random data added to password before hashing) — two users with the same password get different hashes

**In our code:**
```python
pwd_context = CryptContext(schemes=["pbkdf2_sha256"], deprecated="auto")
hashed = pwd_context.hash("mypassword")     # Hash a password
is_valid = pwd_context.verify("mypassword", hashed)  # Verify a password
```

---

### 4.8 Google OAuth 2.0

**What it is:**
OAuth 2.0 is an authorization framework that lets users sign in using their existing Google account instead of creating a new username/password.

**How it works (simplified):**

1. User clicks "Sign in with Google" on our frontend
2. Google shows a consent screen ("FluxCart wants to access your email")
3. User approves → Google gives our frontend an `id_token`
4. Frontend sends the `id_token` to our backend (`POST /auth/google`)
5. Backend verifies the token with Google's servers using `google-auth` library
6. Backend extracts the email from the token
7. If user doesn't exist → create new account. If exists → log them in.
8. Backend returns a JWT (same as regular login)

**Why we use it:**
- **Better UX** — One-click sign-in, no password to remember
- **Security** — We don't handle Google passwords at all
- **Trust** — Users trust Google's auth system

**Admin auto-detection:**
In `auth.py`, there's an `ADMIN_EMAILS` list. If a Google user's email is in this list, they're automatically assigned the admin role.

---

### 4.9 WebSockets

**What they are:**
WebSocket is a communication protocol that provides **full-duplex** (two-way) communication over a single TCP connection.

**HTTP vs WebSocket:**

| Feature | HTTP | WebSocket |
|---------|------|-----------|
| **Direction** | Client → Server → Client (request-response) | Both ways, anytime |
| **Connection** | Opens and closes per request | Stays open permanently |
| **Server can initiate?** | ❌ No (must wait for client to ask) | ✅ Yes (can push data anytime) |
| **Overhead** | Headers sent every time | Minimal after handshake |
| **Best for** | Standard CRUD operations | Real-time updates, live data |

**How we use WebSockets in FluxCart:**

Our `ConnectionManager` class manages all active WebSocket connections:
```python
class ConnectionManager:
    active_connections: List[WebSocket] = []

    async def connect(websocket):    # User opens the site → add to list
    def disconnect(websocket):        # User closes tab → remove from list
    async def broadcast(data):        # Send data to ALL connected users
```

**What gets broadcast:**
- `price_update` — When the ML model recalculates prices (every 10 seconds)
- `cart_update` — When a user adds something to cart
- `purchase_completed` — When a user checks out
- `inventory_update` — When admin restocks inventory
- `product_click` — When a user clicks a product
- `TRAFFIC_SPIKE` — Demo engine activity

**Frontend side:**
The `WebSocketContext` in React establishes a connection to `ws://localhost:8000/ws` and provides `lastMessage` to any component. When a price_update message arrives, the product listing page updates prices without the user refreshing.

**Reconnection with exponential backoff:**
If the WebSocket connection drops (server restart, network issue), the frontend doesn't just immediately retry. It waits:
- 1st retry: 2 seconds
- 2nd retry: 3 seconds
- 3rd retry: 4.5 seconds
- ...up to max 30 seconds

This prevents overwhelming the server with connection attempts.

**How to explain in interview:**
> "I used WebSockets for real-time price broadcasting. The backend maintains a list of all connected clients through a ConnectionManager. Every 10 seconds, when the pricing engine recalculates prices, it calls `manager.broadcast()` which sends the new prices to every connected browser simultaneously. On the frontend, a React Context Provider maintains the WebSocket connection with exponential backoff reconnection, and exposes the latest message to all components via the Context API."

---

### 4.10 Uvicorn

**What it is:**
Uvicorn is an ASGI (Asynchronous Server Gateway Interface) server. It's the actual process that runs your FastAPI application.

**Why we need it:**
FastAPI is just a framework — it defines routes and logic. Uvicorn is the server that listens for incoming HTTP requests, passes them to FastAPI, and sends responses back. Think of it like: FastAPI is the chef (prepares the food), Uvicorn is the waiter (handles customers).

**ASGI vs WSGI:**
- **WSGI** (Gunicorn) — Synchronous. One request at a time per worker. Used for Flask/Django.
- **ASGI** (Uvicorn) — Asynchronous. Can handle thousands of concurrent connections. Required for async frameworks and WebSockets.

**Command:** `python -m uvicorn backend.main:app --reload --port 8000`
- `backend.main:app` — Points to the `app` object in `backend/main.py`
- `--reload` — Auto-restarts when code changes (development only)
- `--port 8000` — Listen on port 8000

---

### 4.11 ReportLab (PDF Generation)

**What it is:**
ReportLab is a Python library for generating PDF documents programmatically.

**Why we use it:**
When a user completes an order, they can download a professional invoice as a PDF. ReportLab lets us create this PDF on the server — with headers, tables, line items, totals, and formatting — all generated from order data.

**In our project:** The `invoice.py` router has an endpoint that:
1. Fetches order data from the database
2. Creates a PDF in memory using ReportLab
3. Returns it as a downloadable file response

---

### 4.12 HTTPX (Discord Webhooks)

**What it is:**
HTTPX is an async HTTP client for Python (like `requests`, but async).

**Why we use it:**
The admin router has a `notify_discord()` function that sends notifications to a Discord channel via webhooks. When prices are recalculated or inventory is restocked, a message is sent to Discord. HTTPX is used because it supports async — we can send the webhook without blocking the API response.

---

## 5. Machine Learning — Deep Dive

### 5.1 Scikit-Learn & Random Forest

**What Scikit-Learn is:**
Scikit-Learn (sklearn) is Python's most popular machine learning library. It provides simple, efficient tools for data analysis and modeling.

**What Random Forest is:**
Random Forest is an **ensemble learning** algorithm. It works by:

1. Creating many **decision trees** (in our case, 20 trees)
2. Each tree is trained on a random subset of the data
3. For a prediction, each tree "votes" → the average of all votes is the final prediction

**Why Random Forest (instead of Linear Regression, Neural Networks, etc.):**

| Algorithm | Pros | Cons | Fit for our use case |
|-----------|------|------|---------------------|
| **Linear Regression** | Simple, fast | Can only learn linear relationships | ❌ Our pricing rules are non-linear |
| **Random Forest** | Handles non-linearity, robust, fast, no overfitting | Less interpretable | ✅ Perfect for our use case |
| **Neural Network** | Can learn anything | Slow to train, needs lots of data, overkill | ❌ Overkill for 4 features |
| **XGBoost** | Very accurate | More complex to tune | ⚠️ Good but unnecessary complexity |

**Our model configuration:**
```python
RandomForestRegressor(n_estimators=20, max_depth=10, random_state=42, n_jobs=-1)
```
- `n_estimators=20` — Use 20 decision trees (more = more accurate but slower)
- `max_depth=10` — Each tree can be at most 10 levels deep (prevents overfitting)
- `random_state=42` — Fixed seed for reproducibility
- `n_jobs=-1` — Use all CPU cores for training

**How to explain in interview:**
> "I used a Random Forest Regressor because it naturally handles the non-linear relationships in our pricing model — for example, the relationship between stock scarcity and price isn't linear, and Random Forest captures this through its ensemble of decision trees. It's also resistant to overfitting since each tree sees only a random subset of the data, and it's fast enough for real-time predictions since each prediction only requires traversing 20 trees."

---

### 5.2 Pandas & NumPy

**Pandas:**
A data manipulation library. We use it to create **DataFrames** — structured tables of data that the ML model can consume.

```python
features = pd.DataFrame([{
    'clicks': 150,
    'views': 500,
    'stock': 8,
    'base_price': 99.99
}])
multiplier = model.predict(features)[0]  # → 1.45
```

**Why Pandas?** The scikit-learn model expects input in DataFrame format. Pandas also makes it easy to manipulate, filter, and transform data during training.

**NumPy:**
A numerical computing library. We use it in the training script for:
- `np.random.randint()` — Generate random training data
- `np.clip()` — Clamp values within a range
- `np.where()` — Conditional logic on arrays
- Fast mathematical operations on large arrays (15,000 samples)

**Why NumPy?** It's orders of magnitude faster than pure Python for numerical operations because it's implemented in C under the hood.

---

### 5.3 Joblib

**What it is:**
Joblib is a library for efficiently serializing (saving to disk) and deserializing (loading from disk) Python objects, especially large numpy arrays and scikit-learn models.

**Why we use it:**
After training the model (which takes a few seconds), we save it to `pricing_model.joblib` (2.6 MB file). When the backend starts, it loads this pre-trained model instead of retraining. This means:
- Server startup is instant (just loads the file)
- The model is consistent (same predictions every time)
- Training is a separate, one-time step

**Why Joblib over pickle?**
Joblib is optimized for large numpy arrays (which scikit-learn models contain). It compresses them efficiently and loads them faster than Python's built-in `pickle`.

---

### 5.4 How the Pricing Model Works (End-to-End)

**Step 1 — Training (one-time, offline):**

Run `python -m backend.services.ml_trainer`. This:

1. Generates 15,000 synthetic data points with 4 features each:
   - `clicks` (0–5000) — how many times users clicked the product
   - `views` (clicks + 0–2000) — how many times users viewed it (always ≥ clicks)
   - `stock` (0–250) — current inventory level
   - `base_price` ($5–$500) — the product's original price

2. Calculates the target **multiplier** using a formula:
   ```
   CTR = clicks / (views + 1)                          // Click-Through Rate
   demand_pressure = (clicks/5000 * 0.5) + (CTR * 0.5) // 0 to 1 scale
   scarcity = 1.0 - (stock/20) if stock < 20           // Scarce items get premium
   clearance = (stock - 100) / 150 if stock > 100      // Excess stock gets discount
   multiplier = 1.0 + (demand * 0.8) + (scarcity * 0.5) - (clearance * 0.3)
   multiplier = clamp(multiplier, 0.23, 2.0)           // Safety bounds
   ```

3. Trains a Random Forest to learn the mapping: `[clicks, views, stock, base_price] → multiplier`
4. Saves the trained model to `pricing_model.joblib`

**Step 2 — Prediction (every 10 seconds, online):**

The background ticker in `main.py` runs this loop:
1. Fetch all products from the database
2. For each product:
   a. Read `clicks` and `views` from Redis
   b. Create feature vector: `[clicks, views, stock, base_price]`
   c. Call `model.predict()` → get multiplier (e.g., 1.45)
   d. Calculate `new_price = base_price × multiplier` (e.g., $99.99 × 1.45 = $144.99)
   e. Apply safety bounds: `max(base_price × 0.23, min(base_price × 2.0, new_price))`
   f. Save new `current_price` to database
3. Broadcast all price updates via WebSocket

**Examples of pricing behavior:**

| Scenario | Clicks | Views | Stock | Base Price | Multiplier | Result Price |
|----------|--------|-------|-------|------------|------------|-------------|
| Normal product | 50 | 200 | 100 | $100 | ~1.0 | ~$100 |
| Trending product | 3000 | 5000 | 50 | $100 | ~1.5 | ~$150 |
| Scarce + hot | 4000 | 6000 | 5 | $100 | ~1.8 | ~$180 |
| Overstocked, low interest | 10 | 50 | 200 | $100 | ~0.7 | ~$70 |
| Out of stock | 500 | 1000 | 0 | $100 | ~1.0 | ~$100 (can't buy anyway) |

---

## 6. Frontend — Deep Dive

### 6.1 React 18

**What it is:**
React is a JavaScript library for building user interfaces using **components** — reusable, self-contained pieces of UI.

**Why React:**
- **Component model** — Build complex UIs by composing small, reusable components
- **Virtual DOM** — React calculates the minimum DOM changes needed, making updates fast
- **Huge ecosystem** — Thousands of libraries available
- **Industry standard** — Most popular frontend framework for hiring

**React 18 features we leverage:**
- **Automatic batching** — Multiple state updates in an event handler are batched into a single re-render
- **StrictMode** — Helps catch common bugs during development (double-renders in dev mode)

**Key React concepts in our project:**
- **useState** — Local component state (e.g., search input value, loading states)
- **useEffect** — Side effects (API calls on mount, WebSocket listeners, interval timers)
- **useContext** — Access global state (auth, cart, WebSocket)
- **useRef** — Mutable references (debounce timers, WebSocket connection, DOM elements)
- **useCallback** — Memoized functions (prevent unnecessary re-renders)
- **useNavigate** — Programmatic navigation (redirect after login)

---

### 6.2 Vite

**What it is:**
Vite is a next-generation frontend build tool created by Evan You (creator of Vue.js). It provides:
- **Lightning-fast dev server** — Uses native ES modules, so no bundling during development
- **Instant Hot Module Replacement (HMR)** — Edit a file → see changes in <100ms
- **Optimized production builds** — Uses Rollup under the hood for production

**Why Vite (instead of Create React App / Webpack):**

| Feature | Vite | Create React App (Webpack) |
|---------|------|---------------------------|
| **Dev server start** | ~300ms | ~10-30 seconds |
| **Hot reload** | <100ms | 1-5 seconds |
| **Bundle size** | Optimized with tree-shaking | Larger |
| **Configuration** | Minimal | Complex webpack config |
| **ES modules** | Native (no bundling in dev) | Full bundle on every change |

**Vite proxy configuration (`vite.config.js`):**
```javascript
server: {
    port: 3000,
    proxy: {
        '/api': { target: 'http://localhost:8000', rewrite: path => path.replace(/^\/api/, '') }
    }
}
```
This means: any request from the frontend to `/api/products` gets forwarded to `http://localhost:8000/products`. This avoids CORS issues during development.

---

### 6.3 React Router DOM

**What it is:**
The standard routing library for React single-page applications (SPAs).

**Why we need it:**
In a SPA, there's only ONE HTML page. React Router intercepts URL changes and renders different components based on the URL — without full page reloads.

**Key concepts used:**
- `<BrowserRouter>` — Wraps the app, provides routing context
- `<Routes>` + `<Route>` — Define which component renders for which URL
- `<Navigate>` — Redirect (e.g., unknown URLs → home)
- `<Link>` — Navigate without page reload (unlike `<a>` tags)
- `useNavigate()` — Programmatic navigation in code
- `useParams()` — Extract URL parameters (e.g., `/product/:id` → get `id`)
- `useSearchParams()` — Read query strings (e.g., `?q=laptop`)

**PrivateRoute pattern:**
```jsx
const PrivateRoute = ({ children, role }) => {
    if (!user) return <Navigate to="/login" />;     // Not logged in → login page
    if (role === 'admin' && user.role !== 'admin')
        return <Navigate to="/" />;                  // Not admin → home
    return children;                                  // Authorized → show the page
};
```

---

### 6.4 Axios

**What it is:**
A promise-based HTTP client for making API requests from the browser.

**Why Axios (instead of native fetch):**

| Feature | Axios | fetch |
|---------|-------|-------|
| **Interceptors** | ✅ (add auth headers automatically) | ❌ Manual |
| **Request/Response transform** | ✅ Auto JSON parsing | Manual `.json()` call |
| **Error handling** | Throws on HTTP errors (4xx/5xx) | Only throws on network errors |
| **Request cancellation** | ✅ Built-in | Manual AbortController |
| **Timeout** | ✅ Built-in | Manual |
| **Progress tracking** | ✅ Upload/download progress | Limited |

**How we use interceptors:**
```javascript
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});
```
This automatically adds the JWT token to EVERY request — so individual API calls don't need to worry about authentication.

---

### 6.5 Recharts

**What it is:**
A composable charting library built specifically for React. Uses D3.js internally but provides a React-friendly API.

**Why we use it:**
The admin dashboard displays:
- **Line charts** — Real-time traffic trends over the last 30 minutes
- **Bar charts** — Per-product click/view comparison, base price vs surge price
- **Responsive containers** — Charts auto-resize based on screen size

**Why Recharts (instead of Chart.js, D3.js):**
- **React-native** — Charts are React components, so they integrate naturally
- **Declarative** — You describe what the chart should look like, not how to draw it
- **Responsive** — Built-in responsive containers
- **Simpler than D3** — D3 is powerful but has a steep learning curve

---

### 6.6 Lucide React

**What it is:**
An icon library providing 1000+ SVG icons as React components. It's a fork of Feather Icons with more icons and active maintenance.

**Why we use it:**
Icons make the UI intuitive. Examples in our project:
- `<ShoppingCart />` — Cart icon in navbar
- `<Search />` — Search bar icon
- `<LogOut />` — Logout button
- `<UserCircle />` — Profile link
- `<LayoutDashboard />` — Admin dashboard link
- `<Clock />` — Recent searches
- `<X />` — Close/remove button

**Why Lucide (instead of Font Awesome, Material Icons):**
- Tree-shakeable — only imports icons you actually use (smaller bundle)
- Consistent design — all icons follow the same visual style
- React-native — each icon is a proper React component with props

---

### 6.7 react-hot-toast

**What it is:**
A lightweight notification library for React. Shows temporary "toast" messages in the corner of the screen.

**Why we use it:**
Provides user feedback for actions:
- ✅ "Product added to cart" (success toast)
- ❌ "Not enough stock" (error toast)
- ✅ "Order placed successfully" (success toast)

**Why react-hot-toast (instead of building our own):**
- Beautiful default styling
- Configurable position, duration, and appearance
- Supports promises (show loading → success/error automatically)
- Tiny bundle size (~5KB)

---

### 6.8 @react-oauth/google

**What it is:**
The official Google OAuth library for React. Provides a pre-built "Sign in with Google" button and handles the OAuth flow.

**How it's used:**
1. `<GoogleOAuthProvider clientId="...">` wraps the entire app (in `main.jsx`)
2. A Google sign-in button is rendered on the login page
3. When user clicks it, Google's OAuth popup appears
4. After user approves, the library returns a `credential` (id_token)
5. We send this token to our backend (`POST /auth/google`) for verification

---

### 6.9 clsx & tailwind-merge

**clsx:**
A utility for conditionally constructing `className` strings.
```javascript
className={clsx('btn', isActive && 'btn-active', isDisabled && 'btn-disabled')}
// Result: "btn btn-active" (if active and not disabled)
```

**tailwind-merge:**
Intelligently merges Tailwind CSS classes, resolving conflicts. For example, if you have `"p-4 p-8"`, it keeps only `"p-8"` (the last one wins).

**Why they're used:**
They make dynamic CSS class management clean and readable, especially when components have conditional styles based on state (hover, active, disabled, loading, etc.).

---

### 6.10 React Context API

**What it is:**
React's built-in solution for global state management. It lets you share data across components without passing props through every intermediate level (avoiding "prop drilling").

**Why Context (instead of Redux, Zustand, etc.):**
For this project's complexity level, Context is sufficient. We have three small, independent state areas:
- **AuthContext** — User authentication state
- **CartContext** — Cart item count
- **WebSocketContext** — WebSocket connection + latest message

Redux would be overkill here — it adds boilerplate (actions, reducers, store) for something that Context handles simply.

**Provider hierarchy in our app:**
```jsx
<AuthProvider>           // Layer 1: Auth state available everywhere
  <CartProvider>         // Layer 2: Cart state available everywhere
    <WebSocketProvider>  // Layer 3: WebSocket available everywhere
      <Router>           // Layer 4: Routing available everywhere
        <App />
      </Router>
    </WebSocketProvider>
  </CartProvider>
</AuthProvider>
```

Any component anywhere in the tree can do `const { user } = useAuth()` to access the current user.

---

## 7. Infrastructure

### 7.1 Docker & Docker Compose

**What Docker is:**
Docker lets you package an application and all its dependencies into a standardized unit called a "container." A container runs the same way on any machine.

**What Docker Compose is:**
A tool for defining and running multi-container Docker applications. Instead of running multiple `docker run` commands, you define everything in a `docker-compose.yml` file and run `docker-compose up`.

**Our `docker-compose.yml`:**
```yaml
services:
  redis:
    image: redis:latest
    ports:
      - "6379:6379"
```

This pulls the official Redis image and runs it on port 6379. One command (`docker-compose up -d`) gives us a running Redis instance.

**Why Docker for Redis?**
Installing Redis natively on Windows is not straightforward. Docker makes it a one-command operation regardless of OS.

---

### 7.2 CORS Middleware

**What CORS is:**
Cross-Origin Resource Sharing. Browsers block requests from one domain (localhost:3000) to another domain (localhost:8000) by default for security.

**Why we need it:**
Our frontend runs on `http://localhost:3000` and our backend on `http://localhost:8000`. Without CORS middleware, the browser would block all API requests.

**Our configuration:**
```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

This tells the browser: "Yes, requests from localhost:3000 are allowed."

---

### 7.3 Vite Proxy

**What it does:**
In development, the Vite dev server acts as a proxy. When the frontend calls `/api/products`, Vite intercepts it and forwards it to `http://localhost:8000/products`.

**Why we need it:**
This eliminates CORS issues during development entirely, because from the browser's perspective, all requests go to `localhost:3000` (same origin). The proxy happens server-side.

---

## 8. Project File Structure Explained

```
FluxCart-main/
├── backend/                      # Python backend
│   ├── config.py                 # App settings (secrets, URLs)
│   ├── database.py               # SQLAlchemy engine & session setup
│   ├── main.py                   # FastAPI app entry point + pricing ticker
│   ├── models/
│   │   ├── db_models.py          # Database table definitions (8 tables)
│   │   └── schemas.py            # Pydantic validation schemas
│   ├── routers/
│   │   ├── auth.py               # Login, register, Google OAuth, JWT
│   │   ├── products.py           # Product listing, search, click tracking
│   │   ├── cart.py               # Cart CRUD + checkout
│   │   ├── admin.py              # Dashboard stats, pricing controls, inventory
│   │   ├── user.py               # Profile, orders, addresses, wishlist
│   │   └── invoice.py            # PDF invoice generation
│   └── services/
│       ├── pricing_engine.py     # ML model integration, price calculation
│       ├── ml_trainer.py         # Model training script
│       ├── pricing_model.joblib  # Pre-trained ML model (2.6 MB)
│       ├── recommendation_engine.py  # "You may also like" logic
│       ├── websocket_manager.py  # WebSocket connection management
│       ├── cart_service.py       # Cart business logic
│       └── demo_engine.py        # Fake traffic simulator for demos
├── frontend/                     # React frontend
│   ├── index.html                # Single HTML page (SPA entry)
│   ├── package.json              # JS dependencies
│   ├── vite.config.js            # Vite + proxy configuration
│   └── src/
│       ├── main.jsx              # React entry point (GoogleOAuthProvider)
│       ├── App.jsx               # Root component (routing, navbar, providers)
│       ├── index.css             # Global styles
│       ├── context/
│       │   ├── AuthContext.jsx   # Authentication global state
│       │   ├── CartContext.jsx   # Cart count global state
│       │   └── WebSocketContext.jsx  # WebSocket connection global state
│       ├── services/
│       │   └── api.js            # All API call functions (Axios)
│       ├── utils/
│       │   └── format.js         # Number/currency formatting helpers
│       └── pages/
│           ├── LoginPage.jsx     # Login + Register + Google sign-in
│           ├── user/
│           │   ├── ProductListing.jsx   # Product catalog with filters
│           │   ├── ProductDetail.jsx    # Single product + recommendations
│           │   ├── CartPage.jsx         # Shopping cart + checkout
│           │   ├── ProfilePage.jsx      # Profile, orders, addresses, wishlist
│           │   └── OrderDetailPage.jsx  # Order details + invoice download
│           └── admin/
│               └── Dashboard.jsx        # Admin analytics dashboard
├── data/
│   └── generate_data.py          # Seed script for sample data
├── docker-compose.yml            # Redis container definition
├── requirements.txt              # Python dependencies
├── test.db                       # SQLite database file
├── seed_products.py              # Product catalog seeder
├── create_db.py                  # Database creation script
├── inspect_db.py                 # Database inspection utility
└── migrate_db.py                 # Database migration script
```

---

## 9. Database Design Explained

```
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│    Users     │     │   Products   │     │    Events    │
├──────────────┤     ├──────────────┤     ├──────────────┤
│ id (PK)      │     │ id (PK)      │     │ id (PK)      │
│ email        │◄────│ name         │◄────│ user_id (FK) │
│ name         │     │ description  │     │ product_id(FK│
│ hashed_pwd   │     │ base_price   │     │ event_type   │
│ role         │     │ current_price│     │ timestamp    │
│ created_at   │     │ stock        │     └──────────────┘
└──────┬───────┘     │ category     │
       │             │ image_url    │     ┌──────────────┐
       │             └──────────────┘     │  CartItems   │
       │                                  ├──────────────┤
       │             ┌──────────────┐     │ id (PK)      │
       ├────────────►│  Addresses   │     │ user_id (FK) │
       │             ├──────────────┤     │ product_id(FK│
       │             │ id (PK)      │     │ quantity     │
       │             │ user_id (FK) │     │ price_at_time│
       │             │ name, phone  │     └──────────────┘
       │             │ address_line │
       │             │ city, state  │     ┌──────────────┐
       │             │ pincode      │     │   Orders     │
       │             │ is_default   │     ├──────────────┤
       │             └──────────────┘     │ id (PK)      │
       │                                  │ user_id (FK) │
       │             ┌──────────────┐     │ total_amount │
       ├────────────►│  Wishlists   │     │ status       │
       │             ├──────────────┤     │ delivery_addr│
       │             │ id (PK)      │     │ created_at   │
       │             │ user_id (FK) │     └──────┬───────┘
       │             │ product_id(FK│            │
       │             │ added_at     │     ┌──────┴───────┐
       │             └──────────────┘     │ OrderItems   │
       │                                  ├──────────────┤
       └─────────────────────────────────►│ id (PK)      │
                                          │ order_id (FK)│
                                          │ product_id(FK│
                                          │ quantity     │
                                          │ price_at_time│
                                          └──────────────┘
```

**Key design decisions:**

1. **`price_at_time` on CartItem and OrderItem** — Locks in the price when the user adds to cart or purchases. Even if the AI changes the price afterwards, the user pays what they saw.

2. **`base_price` vs `current_price` on Product** — `base_price` is the original price (never changes). `current_price` is what the AI adjusts (changes every 10 seconds). This separation lets us always calculate how much the AI has marked up or discounted.

3. **Events table** — Every user interaction (view, click, add_to_cart, purchase) is logged. This is the behavioral data that feeds the recommendation engine and analytics.

4. **`delivery_address` as JSON string on Order** — The address is serialized as JSON at checkout time. This ensures the order always shows the address that was used, even if the user later edits or deletes that address.

---

## 10. API Endpoint Reference

### Authentication (`/auth`)
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/auth/register` | Create new account | No |
| POST | `/auth/login` | Login with email/password | No |
| POST | `/auth/google` | Login with Google OAuth | No |

### Products (`/products`)
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/products/` | List products (with filters/sort) | No |
| GET | `/products/suggestions?q=...` | Search autocomplete | No |
| GET | `/products/{id}` | Get product details (tracks view) | Yes |
| POST | `/products/{id}/click` | Record click event | Yes |

### Cart (`/cart`)
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/cart/add` | Add item to cart | No* |
| GET | `/cart/{user_id}` | Get cart contents | No* |
| DELETE | `/cart/remove/{user_id}/{product_id}` | Remove from cart | No* |
| POST | `/cart/update/{user_id}` | Update quantity | No* |
| POST | `/cart/checkout/{user_id}` | Checkout | No* |

### User (`/user`)
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/user/profile` | Get current user profile | Yes |
| PUT | `/user/profile/update` | Update name/email | Yes |
| GET | `/user/recommendations` | AI recommendations | Yes |
| GET | `/user/orders/{user_id}` | Order history | Yes |
| GET | `/user/order/{order_id}` | Single order detail | Yes |
| PUT | `/user/order/cancel/{order_id}` | Cancel order | Yes |
| GET | `/user/analytics/{user_id}` | Personal analytics | Yes |
| GET | `/user/addresses/{user_id}` | List addresses | Yes |
| POST | `/user/address/add` | Add address | Yes |
| PUT | `/user/address/update/{id}` | Edit address | Yes |
| DELETE | `/user/address/{id}` | Delete address | Yes |
| GET | `/user/wishlist/{user_id}` | View wishlist | Yes |
| POST | `/user/wishlist/add` | Add to wishlist | Yes |
| DELETE | `/user/wishlist/remove/{user_id}/{product_id}` | Remove from wishlist | Yes |

### Admin (`/admin`) — All require admin role
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/admin/dashboard/stats` | Per-product analytics |
| GET | `/admin/analytics/overview` | Summary metrics |
| GET | `/admin/analytics/trends` | Traffic trend data |
| GET | `/admin/analytics/traffic` | Traffic data |
| POST | `/admin/pricing/recalculate` | Force ML price recalculation |
| GET | `/admin/pricing/explain/{id}` | Explain a product's pricing |
| POST | `/admin/pricing/override/{id}` | Manually set a price |
| POST | `/admin/inventory/restock` | Restock all products |
| POST | `/admin/inventory/restock/{id}` | Restock single product |
| GET | `/admin/inventory/status` | Inventory health status |

### Invoice (`/order`)
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/order/invoice/{order_id}` | Download PDF invoice | Yes |

---

## 11. Key Design Patterns Used

### 1. Repository/Service Pattern
Business logic is separated from API routing:
- **Routers** handle HTTP (parse request, call service, return response)
- **Services** handle business logic (CartService, PricingEngine, RecommendationEngine)
- This makes the code testable — you can test services without HTTP

### 2. Dependency Injection (FastAPI)
`Depends()` automatically provides dependencies:
```python
async def get_product(db: AsyncSession = Depends(get_db), user = Depends(get_current_user)):
```
FastAPI creates the DB session and authenticates the user before your function runs.

### 3. Provider Pattern (React)
Context Providers wrap the app to share global state:
```jsx
<AuthProvider>      → provides user, login(), logout()
  <CartProvider>    → provides cartCount, refreshCartCount()
    <WebSocketProvider>  → provides lastMessage, connected
```

### 4. Observer Pattern (WebSocket Broadcasting)
The `ConnectionManager` maintains a list of observers (connected WebSocket clients). When state changes (price update), it notifies all observers via `broadcast()`.

### 5. Middleware Pattern
- **Backend**: CORS middleware processes every request/response
- **Frontend**: Axios interceptors process every API call (add auth token)

### 6. Singleton Pattern
Services are instantiated once and shared:
```python
pricing_engine = PricingEngine(settings.REDIS_URL)  # One instance, used everywhere
cart_service = CartService()                          # One instance
manager = ConnectionManager()                         # One instance
```

---

## 12. Data Flow Walkthroughs

### Flow 1: User Login

```
1. User types email + password on LoginPage
2. Frontend calls authService.login({ email, password })
3. Axios sends POST /auth/login (form-encoded)
4. FastAPI's auth router:
   a. Queries database for user with that email
   b. Hashes the input password and compares with stored hash
   c. If match: creates JWT with {sub: email, role: user, exp: +30min}
   d. Returns {access_token: "eyJ...", token_type: "bearer"}
5. Frontend stores token in localStorage
6. Frontend calls userService.getProfile() (token auto-attached by Axios interceptor)
7. Backend decodes token → fetches full user object → returns it
8. AuthContext sets user state → app re-renders → shows product catalog
```

### Flow 2: Product Price Update (Real-Time)

```
1. Background ticker wakes up (every 10 seconds)
2. Fetches all products from SQLite
3. For each product:
   a. Reads clicks/views from Redis
   b. Feeds [clicks, views, stock, base_price] to ML model
   c. Gets price multiplier (e.g., 1.35)
   d. Calculates new_price = base_price × multiplier
   e. Applies safety bounds (0.23x to 2.0x)
   f. Updates current_price in database
4. Collects all updates: [{product_id: 1, new_price: 145.99}, ...]
5. Calls manager.broadcast({type: "price_update", updates: [...]})
6. WebSocket sends JSON to every connected browser
7. React's WebSocketContext receives the message
8. ProductListing component sees the new lastMessage
9. Updates the displayed price → user sees price change live!
```

### Flow 3: Add to Cart → Checkout

```
ADD TO CART:
1. User clicks "Add to Cart" on ProductDetail page
2. Frontend calls cartService.addToCart(productId, quantity=1)
3. POST /cart/add → CartService.add_to_cart():
   a. Verify product exists
   b. Check stock availability
   c. If already in cart → increment quantity
   d. Else → create new CartItem with price_at_time = current_price
   e. Record ADD_TO_CART event (for analytics)
   f. Commit to database
4. WebSocket broadcasts cart_update → CartContext refreshes count → badge updates

CHECKOUT:
1. User clicks "Place Order" on CartPage
2. Frontend calls cartService.checkout(addressId)
3. POST /cart/checkout/{userId} → CartService.checkout():
   a. Fetch all cart items
   b. Calculate total_amount
   c. Resolve delivery address (fetch from addresses table, serialize as JSON)
   d. Create Order record
   e. For each cart item:
      - Create OrderItem record
      - Record PURCHASE event
      - Decrement product stock
      - Delete cart item
   f. Commit everything
4. WebSocket broadcasts purchase_completed → cart badge resets to 0
5. Frontend shows "Order placed successfully!"
```

---

## 13. Interview Q&A — Common Questions

### Q: "What is your project about?"
> "FluxCart is an AI-powered e-commerce platform that implements dynamic pricing. Unlike traditional e-commerce where prices are static, our platform uses a Machine Learning model — specifically a Random Forest Regressor — that analyzes real-time user engagement metrics like click-through rates and product views, combined with inventory levels, to automatically adjust prices every 10 seconds. These price changes are broadcast live to all connected users via WebSockets, creating a stock-market-like shopping experience."

### Q: "Why did you choose this tech stack?"
> "I chose FastAPI for the backend because it provides native async support and built-in WebSocket handling, which are critical for our real-time pricing feature. React with Vite on the frontend for fast development and a component-based architecture. Redis for sub-millisecond read/write of engagement counters that the ML model consumes every 10 seconds. SQLite for rapid prototyping without infrastructure overhead. The stack is designed for high concurrency and real-time data flow."

### Q: "How does your ML model work?"
> "We use a Random Forest Regressor trained on 15,000 synthetic data points. The features are clicks, views, stock level, and base price. The model predicts a price multiplier between 0.23x and 2.0x. High demand (lots of clicks/views) with low stock pushes the multiplier up. Low demand with high stock brings it down. The model is trained offline using scikit-learn and persisted with Joblib. At runtime, it makes predictions in microseconds."

### Q: "How do real-time price updates work?"
> "When the server starts, a background asyncio task begins. Every 10 seconds, it queries all products, reads their click/view counts from Redis, runs them through the ML model, updates the database, and then broadcasts the new prices through WebSocket to all connected clients. The frontend has a WebSocketContext that maintains a persistent connection with exponential backoff reconnection. When a price_update message arrives, React re-renders the affected product cards instantly."

### Q: "How did you handle authentication?"
> "I implemented dual authentication — traditional email/password login using JWT tokens, and Google OAuth 2.0 for one-click sign-in. Passwords are hashed with PBKDF2-SHA256 via passlib. Upon login, the server issues a JWT containing the user's email and role, valid for 30 minutes. The frontend stores this in localStorage, and an Axios interceptor automatically attaches it to every API request. For authorization, FastAPI dependency injection checks the user's role — admin routes use a `get_current_admin` dependency that verifies the role."

### Q: "Why Redis? Why not just use your main database?"
> "The engagement counters (clicks and views) are updated on every single user interaction and read by the pricing engine every 10 seconds. This is a high-frequency, low-latency requirement. Redis stores data entirely in RAM, giving us sub-millisecond reads and writes — roughly 100x faster than SQLite for simple key-value operations. Using the main database for this would create a bottleneck under high traffic."

### Q: "How did you handle the shopping cart?"
> "The cart is server-side, stored in the database. When a user adds a product, the `price_at_time` is recorded — this locks in the price at the moment of adding, so even if the AI changes the price afterward, the user pays what they saw. The CartService enforces business rules: stock validation, quantity limits, and duplicate handling. On checkout, it creates Order and OrderItem records, decrements stock, logs purchase events, and clears the cart — all in a single database transaction."

### Q: "What design patterns did you use?"
> "Several patterns are used throughout:
> - **Service/Repository pattern** — Separating HTTP routing from business logic for testability
> - **Dependency Injection** — FastAPI's `Depends()` for database sessions and authentication
> - **Provider pattern** — React Context API for global state (auth, cart, WebSocket)
> - **Observer pattern** — WebSocket broadcast system where the ConnectionManager notifies all connected clients
> - **Singleton pattern** — Services like PricingEngine and CartService are instantiated once and shared"

### Q: "What challenges did you face?"
> Possible answers:
> - "Ensuring price consistency — when a user adds to cart at price X, they should pay X even if the AI changes it to Y. Solved with `price_at_time` field."
> - "WebSocket reliability — connections can drop. Implemented exponential backoff reconnection on the frontend."
> - "Async complexity — coordinating the background pricing ticker with incoming HTTP requests without race conditions. Used SQLAlchemy's async sessions which provide connection pooling."
> - "Training data — since we don't have real user data, I designed synthetic data that encodes the pricing rules we want the model to learn."

### Q: "How would you scale this for production?"
> - "Replace SQLite with PostgreSQL for concurrent write support"
> - "Deploy Redis as a managed service (AWS ElastiCache)"
> - "Add Redis Pub/Sub for multi-instance WebSocket broadcasting"
> - "Use a proper ML pipeline (MLflow) for model versioning and retraining"
> - "Add rate limiting to prevent gaming the pricing model"
> - "Implement a CDN for product images"
> - "Containerize everything with Docker and deploy on Kubernetes"

---

## Summary

FluxCart demonstrates competence in:
- **Full-stack development** (Python + JavaScript)
- **Machine Learning integration** in a real application
- **Real-time systems** (WebSockets, background tasks)
- **Security** (JWT, OAuth, password hashing, RBAC)
- **Database design** (normalized schema, foreign keys, relationships)
- **Modern architecture** (async, dependency injection, service pattern)
- **DevOps fundamentals** (Docker, environment configuration)

The key differentiator is the **dynamic pricing engine** — it's not just a CRUD e-commerce app, it has an intelligent backend that makes autonomous pricing decisions based on real-time data.
