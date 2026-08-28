# 🛒 FluxCart
### Intelligent Full-Stack E-Commerce & Dynamic Pricing Platform

[![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![Python 3.10+](https://img.shields.io/badge/Python-3.10+-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://www.python.org/)
[![React 18](https://img.shields.io/badge/React-18.2-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-5.0-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Redis](https://img.shields.io/badge/Redis-7.0-DC382D?style=for-the-badge&logo=redis&logoColor=white)](https://redis.io/)
[![SQLAlchemy](https://img.shields.io/badge/SQLAlchemy-Async_ORM-D71F00?style=for-the-badge&logo=sqlalchemy&logoColor=white)](https://www.sqlalchemy.org/)
[![Scikit-Learn](https://img.shields.io/badge/Scikit--Learn-Machine_Learning-F7931E?style=for-the-badge&logo=scikit-learn&logoColor=white)](https://scikit-learn.org/)
[![Docker](https://img.shields.io/badge/Docker-Containerized-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://www.docker.com/)

---

FluxCart is a modern full-stack e-commerce ecosystem powered by an **AI/ML dynamic pricing engine** and **real-time WebSocket event broadcasting**. It bridges the gap between conventional static e-commerce catalogs and high-frequency demand-driven market pricing — autonomously adjusting product prices in real-time based on live user engagement velocity, stock scarcity, and inventory velocity.

---

## 📑 Table of Contents

- [1. Project Overview](#1-project-overview)
- [2. ✨ Key Features](#2--key-features)
- [3. 🏗️ System Architecture](#3-️-system-architecture)
- [4. 🔄 End-to-End User Flows](#4--end-to-end-user-flows)
- [5. 💰 Dynamic Pricing Engine](#5--dynamic-pricing-engine)
- [6. 🔐 Authentication & Role-Based Access Control](#6--authentication--role-based-access-control)
- [7. 🛍️ Comprehensive E-Commerce Suite](#7-️-comprehensive-e-commerce-suite)
- [8. 👨‍💼 Seller & Admin Control Center](#8--seller--admin-control-center)
- [9. ⚡ Real-Time Layer & Redis Architecture](#9-️-real-time-layer--redis-architecture)
- [10. 🧰 Tech Stack](#10--tech-stack)
- [11. 🗄️ Database Architecture](#11-️-database-architecture)
- [12. 📡 API Architecture](#12--api-architecture)
- [13. 📁 Project Directory Structure](#13--project-directory-structure)
- [14. 🚀 Getting Started](#14--getting-started)
- [15. 🔑 Environment Configuration](#15--environment-configuration)
- [16. 🖥️ Platform Interface Showcase](#16-️-platform-interface-showcase)
- [17. 🧪 Testing & Verification](#17--testing--verification)
- [18. 📈 Engineering Highlights](#18--engineering-highlights)
- [19. 🔮 Future Roadmap](#19--future-roadmap)
- [20. 👨‍💻 Author](#20--author)

---

## 1. Project Overview

### What FluxCart Is
FluxCart is an intelligent full-stack e-commerce web platform engineered with **FastAPI**, **React 18**, **Redis**, and **Scikit-Learn**. In addition to standard e-commerce features (product discovery, cart management, instant checkout, address management, order lifecycle, and seller stores), FluxCart features a production-grade **Dynamic Pricing Engine** that models market economics in software.

### The Core Problem It Solves
Traditional e-commerce platforms rely on rigid, static price tags manually updated by store managers. In fluctuating market conditions, this leads to two major inefficiencies:
1. **Missed Revenue During Demand Spikes:** Viral or high-traffic products sell out at flat baseline prices rather than capturing peak consumer willingness-to-pay.
2. **Deadweight Inventory in Low Demand:** Slow-moving products tie up working capital at fixed prices rather than automatically triggering clearance discounts to accelerate turnover.
3. **Lagging Operational Reaction Time:** Human administrators cannot manually calculate and adjust prices for thousands of SKUs in response to high-velocity user behavior.

### What Makes FluxCart Different
FluxCart treats pricing as a **continuous real-time optimization function**:
- User clickstream signals (`clicks`, `views`, `CTR`) are captured in-memory via Redis at sub-millisecond latencies.
- A pre-trained `RandomForestRegressor` model calculates real-time price multiplier curves bounded within strict mathematical safety bounds (`0.23x` floor to `2.00x` ceiling).
- An asynchronous background pricing ticker continuously evaluates catalog demand and pushes updated prices over persistent WebSocket channels to active browser sessions without requiring manual page reloads.
- A category-affinity recommendation engine personalizes product suggestions based on user interaction trails (`VIEW`, `CLICK`, `ADD_TO_CART`, `PURCHASE`).

---

## 2. ✨ Key Features

### 🛒 Customer Experience & Product Discovery
- **Multi-Category Catalog:** Hierarchical category and subcategory filtering across Electronics, Clothing, Home & Garden, Beauty, Sports, Books, and Toys.
- **Instant Search & Autocomplete:** Real-time search query matching across product names, categories, subcategories, and brand names with debounce.
- **Multi-Dimensional Filters:** Filter by category, subcategory, brand, and interactive price range sliders; sort by Price (Low to High / High to Low), Customer Rating, and Popularity (event volume).
- **Rich Product Detail Pages:** High-resolution multi-image galleries, specification grids, verified buyer reviews, dynamic star rating calculations, and live stock countdown badges.
- **Product Variants (SKUs):** Variant selection (RAM/Storage, Color, Size) with variant-specific SKU tracking, stock availability, and modifier pricing.

### 💰 Dynamic Pricing & Personalization
- **AI-Powered Demand Multiplier:** Automated price adjustments based on live user engagement velocity and inventory scarcity.
- **Live Visual Pricing Badges:** Visual badges highlighting active discounts, surge demand indicators, and deal countdown timers.
- **Behavioral Personalization:** Category-affinity recommendation engine matching products to individual users based on past interactions.
- **Recently Viewed & Buy Again:** Quick re-order workflows powered by order history analysis and Redis-cached recent product trails.

### 💳 Cart, Checkout & Orders
- **Dual Purchase Modes:**
  - **Full Cart Checkout:** Multi-item cart with quantity increments, real-time stock ceiling validation, and price-at-time persistence.
  - **1-Click Instant "Buy Now":** Direct modal checkout for single items, bypassing the cart with instant address selection and live dynamic price locking.
- **Multi-Address Book:** Save and manage multiple delivery addresses (Home, Work, Other) with default address tagging.
- **Order Lifecycle Management:** Order tracking with state transitions (`PROCESSING` → `SHIPPED` → `DELIVERED` / `CANCELLED`).
- **Automated PDF Invoice Generation:** On-demand professional PDF tax invoice rendering powered by ReportLab with full itemization, tax breakdown, and formatted currency.

### 👨‍💼 Seller & Admin Control
- **Seller Portal:** Storefront onboarding, product listing creation, multi-image upload support, catalog price & stock adjustments, and seller revenue analytics.
- **Admin AI Control Center:**
  - Real-time traffic area charts powered by Recharts.
  - Base price vs. Surge price comparison matrix with live search.
  - Global inventory monitoring with stock status badges (`OUT OF STOCK`, `CRITICAL < 5`, `LOW < 10`, `NORMAL`).
  - Interactive pricing simulator and manual price override capabilities.
  - Mass & single-item restock triggers broadcasting immediate live updates.
  - User role management (promoting/demoting between `USER`, `SELLER`, `ADMIN`).
  - Order fulfillment management and external Discord Webhook notifications.

### ⚡ Real-Time & Event Engine
- **WebSocket Event Hub:** Instant broadcast of price recalculations, inventory adjustments, and traffic spikes to connected clients.
- **Asynchronous Background Workers:** Periodic pricing evaluation loop running independently of HTTP request lifecycles.

---

## 3. 🏗️ System Architecture

FluxCart uses a decoupled, asynchronous architecture designed for high-throughput reads, low-latency telemetry collection, and relational persistence.

```mermaid
flowchart TD
    subgraph ClientLayer ["Client Layer (React 18 + Vite SPA)"]
        UI["Customer Storefront & Catalog"]
        ADMIN_UI["Admin AI Control Center"]
        SELLER_UI["Seller Portal"]
        WS_CLIENT["WebSocket Client (ws://localhost:8000/ws)"]
        AUTH_CTX["AuthContext (JWT & Google OAuth)"]
        CART_CTX["CartContext (State Sync)"]
    end

    subgraph APIGateway ["FastAPI Application Gateway"]
        CORS["CORS Middleware"]
        ROUTER_AUTH["/auth (JWT & OAuth)"]
        ROUTER_PROD["/products & /categories"]
        ROUTER_CART["/cart & /orders"]
        ROUTER_USER["/user & /users"]
        ROUTER_ADMIN["/admin (Stats & Controls)"]
        ROUTER_SELLER["/seller (Catalog & Store)"]
        ROUTER_DEALS["/deals & /support"]
        ROUTER_INV["/order/{id}/invoice (PDF)"]
        WS_HUB["WebSocket Hub (/ws)"]
    end

    subgraph ServicesLayer ["Business Logic & Services"]
        AUTH_SVC["Passlib CryptContext & Jose JWT"]
        PRICE_ENG["PricingEngine"]
        ML_MODEL["Scikit-Learn RandomForest (.joblib)"]
        RECOM_ENG["RecommendationEngine"]
        CART_SVC["CartService (Validation & Stock Lock)"]
        WS_MGR["ConnectionManager"]
        PDF_SVC["ReportLab PDF Generator"]
        BG_TICKER["Asyncio Pricing Ticker (15s Loop)"]
    end

    subgraph StorageLayer ["Persistence & Caching"]
        SQLITE[("SQLite Database (aiosqlite / Async SQLAlchemy)")]
        REDIS[("Redis 7 (In-Memory Counters & Recent Lists)")]
    end

    subgraph ExternalServices ["External Integrations"]
        GOOGLE_OAUTH["Google OAuth 2.0 Identity"]
        DISCORD["Discord Webhook Alerts"]
    end

    %% Client to Gateway
    UI --> CORS
    ADMIN_UI --> CORS
    SELLER_UI --> CORS
    WS_CLIENT <--> WS_HUB

    %% Gateway to Routers
    CORS --> ROUTER_AUTH
    CORS --> ROUTER_PROD
    CORS --> ROUTER_CART
    CORS --> ROUTER_USER
    CORS --> ROUTER_ADMIN
    CORS --> ROUTER_SELLER
    CORS --> ROUTER_DEALS
    CORS --> ROUTER_INV

    %% Routers to Services
    ROUTER_AUTH --> AUTH_SVC
    ROUTER_AUTH --> GOOGLE_OAUTH
    ROUTER_PROD --> PRICE_ENG
    ROUTER_PROD --> REDIS
    ROUTER_CART --> CART_SVC
    ROUTER_USER --> RECOM_ENG
    ROUTER_ADMIN --> PRICE_ENG
    ROUTER_ADMIN --> DISCORD
    ROUTER_INV --> PDF_SVC
    WS_HUB --> WS_MGR

    %% Services to Data & Background
    PRICE_ENG --> ML_MODEL
    PRICE_ENG --> REDIS
    BG_TICKER --> PRICE_ENG
    BG_TICKER --> WS_MGR
    CART_SVC --> SQLITE
    RECOM_ENG --> SQLITE
    RECOM_ENG --> REDIS
    ROUTER_PROD --> SQLITE
    ROUTER_ADMIN --> SQLITE
    ROUTER_SELLER --> SQLITE
    ROUTER_AUTH --> SQLITE
```

---

## 4. 🔄 End-to-End User Flows

### Customer Shopping & Instant Checkout Flow
```mermaid
sequenceDiagram
    autonumber
    actor Customer as Customer
    participant Frontend as React Frontend
    participant API as FastAPI Backend
    participant Redis as Redis Cache
    participant Engine as Pricing Engine
    participant DB as SQLite DB

    Customer->>Frontend: Browse Catalog / Search Product
    Frontend->>API: GET /products?category=...&search=...
    API->>DB: Query approved products & variants
    API-->>Frontend: Return product catalog
    
    Customer->>Frontend: Open Product Detail Page
    Frontend->>API: GET /products/{id} & POST /products/{id}/click
    API->>Redis: INCR product:{id}:views & product:{id}:clicks
    API->>DB: Record Event (VIEW/CLICK) & RecentlyViewed
    API-->>Frontend: Return product details & variants

    Note over Engine,Redis: Background Ticker (every 15s) reads clicks/views/stock
    Engine->>Redis: MGET product:{id}:clicks, product:{id}:views
    Engine->>Engine: Predict dynamic price multiplier via Random Forest
    Engine->>DB: Commit updated current_price
    Engine->>Frontend: WebSocket Broadcast {type: "price_update", updates: [...]}
    Frontend-->>Customer: Price updates live on screen without reload!

    Customer->>Frontend: Click "Buy Now" (or Add to Cart)
    Frontend->>API: POST /orders/buy-now (product_id, variant_id, qty, address_id)
    API->>DB: Verify stock availability & address
    API->>Engine: Re-evaluate dynamic price (server-side verification)
    API->>DB: Create Order + OrderItem, Decrement Stock, Record PURCHASE Event
    API-->>Frontend: Return Order Confirmation (Order ID & Summary)
    Customer->>Frontend: Download Tax Invoice (GET /order/{id}/invoice)
    Frontend->>API: Fetch Invoice PDF
    API-->>Customer: Stream ReportLab-generated PDF Invoice
```

### Seller Flow
1. **Store Registration:** User navigates to `/sell`, registers a store name and description (`POST /seller/register`), instantly upgrading account role to `SELLER`.
2. **Catalog Management:** Seller creates products with images, specifications, base prices, categories, and initial inventory (`POST /seller/products`).
3. **Inventory & Price Adjustment:** Seller adjusts base prices or replenishes units (`PUT /seller/products/{id}`).
4. **Sales Analytics:** Seller monitors units sold, total revenue, and top-performing products (`GET /seller/analytics`).

### Administrator Flow
1. **Authentication & Privilege Verification:** Admin signs in with administrative credentials or authorized Google email. The system verifies `role == "admin"` in both backend dependencies and frontend routing.
2. **Real-Time Monitoring:** Admin monitors live traffic charts, event velocity, aggregate revenue, conversion rates, and catalog stock health.
3. **Manual Overrides & Restocking:** Admin can test pricing hypotheses in the interactive simulator, force price overrides (`POST /admin/pricing/override/{id}`), or trigger mass catalog restocks (`POST /admin/inventory/restock`).
4. **Role & Order Governance:** Admin manages user roles (`POST /admin/users/{id}/role`) and updates order fulfillment statuses (`PUT /admin/orders/{id}/status`).

---

## 5. 💰 Dynamic Pricing Engine

### Engineering Concept
In FluxCart, dynamic pricing is not a heuristic markup rule — it is an autonomous feedback loop combining high-velocity event telemetry, machine learning regression, and server-side safety constraints.

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        DYNAMIC PRICING ENGINE PIPELINE                  │
│                                                                         │
│   [Live Telemetry] ──► [Redis Buffer] ──► [Feature Vector]              │
│    • User Views          • INCR Views      • clicks                     │
│    • User Clicks         • INCR Clicks     • views                      │
│    • Add to Cart                           • stock                      │
│                                            • base_price                 │
│                                                   │                     │
│                                                   ▼                     │
│   [Safety Bounds] ◄── [Multiplier] ◄── [RandomForestRegressor]          │
│    • Floor:  0.23x     Predicted        • 20 Estimators                 │
│    • Ceil:   2.00x     Multiplier       • Synthetic Market Training     │
│    • Decimals: 2                                                        │
│           │                                                             │
│           ▼                                                             │
│   [Database Update] ──► [WebSocket Broadcast] ──► [Live React Client]   │
│    current_price         /ws (All Clients)         Zero-reload UI update│
└─────────────────────────────────────────────────────────────────────────┘
```

### Signals Influencing Pricing
1. **Clicks (`clicks`):** Measured via `INCR product:{id}:clicks` in Redis on user interactions. High click velocity signals active purchase intent.
2. **Views (`views`):** Measured via `INCR product:{id}:views` in Redis on product detail visits.
3. **Click-Through Rate (CTR):** $\text{CTR} = \frac{\text{clicks}}{\text{views} + 1}$, measuring conversion velocity.
4. **Inventory Stock Level (`stock`):**
   - **Low Stock Scarcity ($1 \le \text{stock} \le 20$):** High demand + low stock drives a scarcity surge.
   - **High Stock Clearance ($\text{stock} > 100$):** High stock + low engagement triggers automatic clearance discounts.
   - **Out of Stock ($\text{stock} = 0$):** Scarcity markup is neutralized since the item cannot be purchased.
5. **Base Price (`base_price`):** Serves as the anchor for all percentage multipliers.

### Machine Learning Implementation
- **Model:** `RandomForestRegressor(n_estimators=20, max_depth=10, random_state=42)`
- **Training Artifact:** Trained on 15,000 synthetic market interaction data points and serialized to `backend/services/pricing_model.joblib`.
- **Vectorized Batch Inference:** The pricing engine utilizes Pandas DataFrames to perform vectorized batch predictions across the entire catalog in $<5\text{ms}$ during background ticker cycles.
- **Graceful Fallback:** If the serialized model artifact is unavailable, the engine falls back to a deterministic mathematical heuristic:
  $$\text{Multiplier} = 1.0 + (\text{clicks} \times 0.012) + (\text{views} \times 0.001) + \text{ScarcityBonus}$$

### Strict Safety Bounds
To protect consumers from predatory surges and sellers from unprofitable deep discounting, all calculated multipliers are strictly bounded:
- **Minimum Floor:** $0.23 \times \text{Base Price}$ (maximum $77\%$ clearance discount)
- **Maximum Ceiling:** $2.00 \times \text{Base Price}$ (maximum $100\%$ demand surge)

### Server-Side Pricing Validation
Dynamic prices displayed on the client are considered advisory. During checkout (`/orders/buy-now` or `/cart/checkout`), the backend **re-evaluates and calculates the true dynamic price on the server**. This prevents client-side price tampering via browser inspection tools or stale pricing cached across network latencies.

---

## 6. 🔐 Authentication & Authorization

FluxCart implements a multi-role authentication system with dual login options: standard email/password credentials and Google OAuth 2.0.

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    AUTHENTICATION & ROLE HIERARCHY                      │
│                                                                         │
│        [Google OAuth 2.0]            [Email & Password]                 │
│         Google ID Token               PBKDF2-SHA256 Hash                │
│                 │                             │                         │
│                 └──────────────┬──────────────┘                         │
│                                ▼                                        │
│                   [FastAPI JWT Token Generator]                         │
│                    HS256 Encoded Bearer Token                           │
│                    Payload: {sub: email, id, role}                      │
│                                │                                        │
│          ┌─────────────────────┼─────────────────────┐                  │
│          ▼                     ▼                     ▼                  │
│      Role: USER           Role: SELLER          Role: ADMIN             │
│   • Browse & Search     • All USER powers     • All SELLER powers       │
│   • Cart & Buy Now      • Register Store      • AI Control Center       │
│   • Wishlist & Reviews  • List Products       • Live Traffic Analytics  │
│   • Address Book        • Edit Catalog        • Mass/Single Restock     │
│   • Order History       • Seller Analytics    • Pricing Overrides       │
│   • PDF Invoices                              • Role & Order Management │
│                                               • Discord Alerts          │
└─────────────────────────────────────────────────────────────────────────┘
```

### Security Details
- **Password Hashing:** Passwords are encrypted using `passlib.context.CryptContext` with `pbkdf2_sha256` hashing.
- **JWT Tokens:** Issued using `python-jose` with `HS256` algorithm, signed with a configurable server `SECRET_KEY` and expiring after `ACCESS_TOKEN_EXPIRE_MINUTES` (default: 30 minutes).
- **Google OAuth 2.0:** Verified server-side via `google.oauth2.id_token.verify_oauth2_token` against the Google OAuth Client ID. New Google users are automatically provisioned.
- **FastAPI Security Dependencies:**
  - `get_current_user`: Extracts and validates the Bearer JWT token from request headers, querying the current user from the database.
  - `get_optional_current_user`: Non-blocking dependency allowing unauthenticated public browsing while attributing events to authenticated sessions.
  - `get_current_admin`: Enforces `role == "admin"`, returning HTTP `403 Forbidden` if unauthorized.
- **Frontend Route Guards:**
  - `PrivateRoute`: Redirects unauthenticated users to `/login` with return URL query params.
  - `AdminRoute`: Verifies administrator privileges and presents a custom styled `403 Access Denied` UI if a non-admin attempts access.

---

## 7. 🛍️ Comprehensive E-Commerce Suite

| Capability | Implementation Details |
| :--- | :--- |
| **Categories & Taxonomy** | Relational `Category` model with self-referencing subcategories. Auto-aggregated distinct category endpoints (`/products/categories`). |
| **Product Filtering** | Case-insensitive multi-parameter SQL filtering across `category`, `subcategory`, `brand`, `search`, and `min_price`/`max_price`. |
| **Sort Dimensions** | Price ascending (`price_asc`), price descending (`price_desc`), rating (`rating`), and popularity (`popularity` via outer-joined event counts). |
| **Product Variants** | `ProductVariant` entity supporting SKUs, custom attribute JSONs (e.g. RAM, storage, size), price modifiers, and variant-specific inventory tracking. |
| **Dual Checkout Modes** | Standard multi-item persistent cart checkout + 1-Click direct "Buy Now" modal. |
| **Address Management** | Complete CRUD address book (`/user/addresses`) supporting default delivery address selection and validation. |
| **Customer Reviews** | Star rating system with verified buyer names, comments, and automated recalculation of product average rating and review counts. |
| **Wishlist** | User wishlist repository (`/user/wishlist`) allowing one-click save and removal. |
| **Order History** | Historical order tracking (`/user/orders/{user_id}`) with detailed item breakdowns, pricing history, and status updates. |
| **PDF Tax Invoices** | Built-in ReportLab PDF generator (`/order/{order_id}/invoice`) rendering A4 tax invoices with INR/USD formatting and business details. |
| **Customer Support** | Support ticket submission system (`/support/tickets`) and categorical FAQ repository. |

---

## 8. 👨‍💼 Seller & Admin Control Center

### Seller Control Center (`/sell`)
- **Instant Merchant Onboarding:** Convert any customer account into a verified seller profile with store name and description.
- **Catalog Management:** Create new product listings with multi-image URL arrays, technical specifications, initial inventory, and base price configuration.
- **Price & Inventory Adjustments:** Inline editing of stock levels and base prices for owned catalog items.
- **Seller Metrics:** Total sales volume, total units dispatched, active product counts, and top 5 revenue-generating items.

### Admin AI Control Center (`/admin`)
- **Live Traffic Telemetry:** 35-minute sliding window traffic area chart powered by Recharts, plotting user interaction velocity.
- **Real-Time Price Monitor:** Live searchable matrix displaying Base Price, Current Price, AI Multiplier, Clicks, Views, Purchases, and Calculated Demand Scores (0–100%).
- **Interactive Price Simulator:** Test and verify dynamic multiplier adjustments in real time against arbitrary click/view/stock values.
- **Manual Price Overrides:** Force a static price override on any product, instantly committed to the database and broadcasted via WebSockets.
- **Inventory Restock Hub:** Trigger instant mass restocks (+20 to 50 units across catalog) or restock individual SKUs with automated WebSocket notifications.
- **User Role Management:** Search users, view lifetime orders and spending, and promote/demote between `user`, `seller`, and `admin`.
- **Order Fulfillment:** Filter and review global orders, update fulfillment statuses (`PROCESSING` → `SHIPPED` → `DELIVERED` / `CANCELLED`), and trigger external Discord Webhook notifications.

---

## 9. ⚡ Real-Time Layer & Redis Architecture

FluxCart utilizes **Redis 7** and **FastAPI WebSockets** to maintain high responsiveness without database contention:

```mermaid
flowchart LR
    subgraph Client ["Connected Clients"]
        C1["Browser Session 1"]
        C2["Browser Session 2"]
        C3["Admin Dashboard"]
    end

    subgraph WS_Server ["FastAPI WebSocket Hub (/ws)"]
        MGR["ConnectionManager"]
    end

    subgraph RedisStore ["Redis In-Memory Key Spaces"]
        K1["product:{id}:clicks (INCR)"]
        K2["product:{id}:views (INCR)"]
        K3["user:{id}:recently_viewed (LPUSH/LTRIM)"]
    end

    subgraph Workers ["Asyncio Background Ticker (15s)"]
        TICKER["Pricing Ticker"]
    end

    C1 -- "Click / View" --> RedisStore
    C2 -- "Click / View" --> RedisStore
    TICKER -- "MGET Batch" --> RedisStore
    TICKER -- "Broadcast Updates" --> MGR
    MGR -- "Push Price Updates" --> C1
    MGR -- "Push Price Updates" --> C2
    MGR -- "Push Price Updates" --> C3
```

### Redis Key Structure
- `product:{id}:clicks` — `Integer` counter incremented via `INCR` on click events.
- `product:{id}:views` — `Integer` counter incremented via `INCR` on product views.
- `user:{id}:recently_viewed` — `List` storing up to 20 recent product IDs per user (`LPUSH` and `LTRIM`).

### WebSocket Event Protocol
Clients connect to `ws://localhost:8000/ws`. The `ConnectionManager` maintains active connection references and handles disconnections gracefully. Events broadcasted include:
- `price_update`: Array of `{ product_id, new_price }` sent after background ticker recalculations or manual overrides.
- `product_click`: Real-time `{ product_id, clicks }` broadcast on user clicks for live admin dashboards.
- `inventory_update`: Array of restocked products pushed when inventory is replenished.
- `TRAFFIC_SPIKE`: Event trigger broadcasted during high-velocity traffic spikes.

---

## 10. 🧰 Tech Stack

| Layer | Technology | Purpose & Implementation |
| :--- | :--- | :--- |
| **Frontend Framework** | **React 18.2** | Component-based reactive UI architecture |
| **Build Tool** | **Vite 5.0** | Lightning-fast HMR and optimized production bundling |
| **Routing** | **React Router DOM 6.18** | Client-side SPA routing with private and role-based guards |
| **Data Visualizations** | **Recharts 2.9** | Responsive real-time traffic and analytics charts |
| **Icons & UI Feedback** | **Lucide React & React Hot Toast** | Modern icons and asynchronous notifications |
| **Styling** | **Custom Design System (Vanilla CSS)** | High-contrast modern e-commerce UI with dark navigation |
| **OAuth Integration** | **@react-oauth/google 0.13** | Client-side Google Identity Services button and token exchange |
| **Backend Framework** | **FastAPI 0.100+** | High-performance asynchronous Python API with automatic OpenAPI generation |
| **ASGI Web Server** | **Uvicorn** | High-throughput asynchronous server running the FastAPI event loop |
| **Database** | **SQLite 3 via aiosqlite** | Asynchronous relational persistence with zero setup friction |
| **ORM** | **SQLAlchemy 2.0 (Async)** | Async session management, relational mapping, and complex joins |
| **In-Memory Cache** | **Redis 7 (aioredis)** | High-velocity counter caching and telemetry buffering |
| **Machine Learning** | **Scikit-Learn (Random Forest)** | Pre-trained regression model for dynamic price multipliers |
| **Data Processing** | **Pandas & NumPy** | Fast vectorized feature processing and dataset generation |
| **PDF Generation** | **ReportLab** | Programmatic vector PDF invoice layout and rendering |
| **Security & Auth** | **Python-Jose & Passlib** | JWT token encoding/decoding and PBKDF2-SHA256 password hashing |
| **Containerization** | **Docker & Docker Compose** | Multi-container Redis infrastructure orchestration |

---

## 11. 🗄️ Database Architecture

FluxCart utilizes an asynchronous relational schema with foreign key integrity and cascading deletions.

```mermaid
erDiagram
    User ||--o{ Order : places
    User ||--o{ Address : owns
    User ||--o{ Wishlist : saves
    User ||--o{ CartItem : holds
    User ||--o{ Review : writes
    User ||--o{ Event : triggers
    User ||--o| SellerProfile : operates
    User ||--o{ SupportTicket : opens

    Product ||--o{ ProductVariant : has
    Product ||--o{ OrderItem : contains
    Product ||--o{ CartItem : added_as
    Product ||--o{ Review : receives
    Product ||--o{ Wishlist : listed_in
    Product ||--o{ Event : targeted_by
    Product ||--o{ Deal : featured_in
    Product }o--|| Category : belongs_to

    Order ||--|{ OrderItem : includes
    Category ||--o{ Category : parent_sub

    User {
        int id PK
        string email UK
        string name
        string hashed_password
        string role "admin | user | seller"
        datetime created_at
    }

    Product {
        int id PK
        string name
        string description
        float base_price
        float current_price
        int stock
        string category
        string subcategory
        string brand
        string image_url
        text images "JSON Array"
        text specifications "JSON Object"
        float rating
        int review_count
        int seller_id FK
        string status
    }

    ProductVariant {
        int id PK
        int product_id FK
        string sku UK
        string name
        text attributes "JSON Object"
        float price_modifier
        float base_price
        float current_price
        int stock
        boolean is_active
    }

    Order {
        int id PK
        string order_number UK
        int user_id FK
        float total_amount
        float delivery_charges
        string status "processing | shipped | delivered | cancelled"
        string delivery_address "JSON String"
        datetime created_at
    }

    OrderItem {
        int id PK
        int order_id FK
        int product_id FK
        int variant_id FK
        int quantity
        float price_at_time
    }

    Address {
        int id PK
        int user_id FK
        string name
        string phone
        string address_line
        string city
        string state
        string pincode
        string country
        string address_type
        boolean is_default
    }

    Review {
        int id PK
        int product_id FK
        int user_id FK
        int rating
        string title
        text comment
        datetime created_at
    }

    SellerProfile {
        int id PK
        int user_id FK
        string store_name
        string store_description
        string status
        float rating
    }

    Deal {
        int id PK
        int product_id FK
        float discount_percentage
        float deal_price
        datetime start_time
        datetime end_time
        boolean is_active
    }
```

---

## 12. 📡 API Architecture

FluxCart exposes 35+ REST endpoints organized into modular FastAPI routers alongside a persistent WebSocket gateway:

| Route Prefix | Tags | Key Endpoints | Functionality |
| :--- | :--- | :--- | :--- |
| `/auth` | Authentication | `POST /register`, `POST /login`, `POST /google` | User registration, password verification, Google OAuth verification, JWT issuance |
| `/products` | Catalog & Discovery | `GET /`, `GET /{id}`, `POST /{id}/click`, `GET /{id}/reviews`, `POST /{id}/reviews`, `GET /suggestions` | Filtered product catalog, live views/clicks telemetry, SKU reviews, search autocomplete |
| `/categories` | Taxonomy | `GET /`, `GET /{id}/products` | Distinct category/subcategory hierarchy and category product listings |
| `/cart` | Cart Operations | `GET /`, `POST /add`, `PUT /update`, `DELETE /remove/{id}`, `POST /checkout` | Persistent cart retrieval, quantity modification with stock ceiling checks, multi-item checkout |
| `/orders` | Order Lifecycle | `POST /buy-now`, `GET /user/{user_id}`, `GET /{order_id}`, `POST /{order_id}/cancel` | 1-Click Buy Now with server-side price validation, order tracking, order cancellation with restock |
| `/user` & `/users` | User & Profile | `GET /profile`, `GET /me`, `GET /recommendations`, `GET /addresses`, `GET /wishlist`, `GET /analytics/{id}` | User profile, category-affinity recommendations, address book CRUD, wishlist management |
| `/admin` | Administration | `GET /dashboard/stats`, `GET /analytics/traffic`, `POST /inventory/restock`, `POST /pricing/override/{id}`, `GET /users`, `PUT /orders/{id}/status` | Admin AI Control Center, live telemetry charts, mass restock, price override, role management |
| `/seller` | Merchant Operations | `POST /register`, `GET /me`, `GET /products`, `POST /products`, `PUT /products/{id}`, `GET /analytics` | Merchant onboarding, store profile, catalog publishing, seller sales analytics |
| `/deals` | Promotions | `GET /`, `POST /create` | Active promotional deals with countdown limits |
| `/order` | Invoicing | `GET /{order_id}/invoice` | Programmatic ReportLab PDF tax invoice generation and streaming |
| `/support` | Customer Support | `GET /faqs`, `GET /tickets`, `POST /tickets` | FAQ catalog and support ticket submission |
| `/ws` | Real-Time Gateway | `WebSocket /ws` | Bidirectional WebSocket connection hub for live price, restock, and click broadcasts |

> **Interactive API Documentation:** Complete Swagger UI documentation is available at `http://localhost:8000/docs` and ReDoc at `http://localhost:8000/redoc`.

---

## 13. 📁 Project Directory Structure

```
Fluxcart/
├── backend/
│   ├── models/
│   │   ├── db_models.py           # SQLAlchemy database entities and table definitions
│   │   └── schemas.py             # Pydantic request and response validation schemas
│   ├── routers/
│   │   ├── admin.py               # Admin dashboard, analytics, overrides, and restock endpoints
│   │   ├── auth.py                # Registration, login, Google OAuth, and JWT dependencies
│   │   ├── cart.py                # Cart item persistence and cart-based checkout
│   │   ├── deals.py               # Promotional deals and discount management
│   │   ├── invoice.py             # ReportLab programmatic PDF tax invoice generator
│   │   ├── orders.py              # 1-Click Buy Now, order tracking, and order cancellations
│   │   ├── products.py            # Catalog listing, search, filtering, variants, and reviews
│   │   ├── seller.py              # Seller onboarding, store profile, and product creation
│   │   ├── support.py             # FAQ catalog and support ticketing system
│   │   └── user.py                # User profile, recommendations, address book, and wishlist
│   ├── services/
│   │   ├── cart_service.py        # Cart business logic, inventory verification, and order creation
│   │   ├── demo_engine.py         # Synthetic traffic generator for live demonstration
│   │   ├── ml_trainer.py          # Random Forest training script generating pricing_model.joblib
│   │   ├── pricing_engine.py      # Core Dynamic Pricing Engine with Redis buffering & AI inference
│   │   ├── pricing_model.joblib   # Pre-trained Scikit-Learn Random Forest model artifact
│   │   ├── recommendation_engine.py # Category-affinity recommendation engine
│   │   └── websocket_manager.py   # ConnectionManager hub for real-time WebSocket broadcasts
│   ├── config.py                  # Pydantic BaseSettings environment configuration
│   ├── database.py                # Asynchronous SQLAlchemy engine and sessionmaker
│   └── main.py                    # FastAPI entrypoint, CORS setup, router registration & background ticker
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AddressManager.jsx     # Address book CRUD modal and selection
│   │   │   ├── BuyNowModal.jsx        # 1-Click direct purchase checkout modal
│   │   │   ├── CartCheckoutModal.jsx  # Multi-item cart checkout modal
│   │   │   ├── CategoryDrawer.jsx     # Side navigation drawer for category taxonomy
│   │   │   ├── Header.jsx             # Top search bar, category picker, user menu & cart badge
│   │   │   ├── HeroCarousel.jsx       # Homepage promotional carousel banner
│   │   │   ├── PriceDisplay.jsx       # Dynamic price visual badge with base price comparison
│   │   │   ├── ProductCard.jsx        # Catalog product card with instant action buttons
│   │   │   ├── ProductGallery.jsx     # Image viewer and thumbnail selector
│   │   │   ├── ProductInfo.jsx        # Product specifications, stock alerts, and seller info
│   │   │   ├── SecondaryNav.jsx       # Sub-navigation bar with quick department links
│   │   │   └── VariantSelector.jsx    # SKU variant selection pills (RAM, storage, size)
│   │   ├── context/
│   │   │   ├── AuthContext.jsx        # User session, JWT decoding, and login/logout state
│   │   │   ├── CartContext.jsx        # Global cart item count and sync listener
│   │   │   └── WebSocketContext.jsx   # Persistent WebSocket client connection & message emitter
│   │   ├── pages/
│   │   │   ├── admin/
│   │   │   │   └── Dashboard.jsx      # Admin AI Control Center, live charts & controls
│   │   │   ├── user/
│   │   │   │   ├── BestSellersPage.jsx     # Popular products sorted by sales volume
│   │   │   │   ├── BuyAgainPage.jsx        # Re-order catalog from historical purchases
│   │   │   │   ├── CartPage.jsx            # Cart item list, subtotal, and quantity adjustment
│   │   │   │   ├── CustomerServicePage.jsx # Help desk, FAQs, and ticket submission
│   │   │   │   ├── DealsPage.jsx           # Promotional deals with countdown timers
│   │   │   │   ├── NewReleasesPage.jsx     # Recently added catalog items
│   │   │   │   ├── OrderDetailPage.jsx     # Individual order breakdown & invoice download
│   │   │   │   ├── ProductDetail.jsx       # Complete product page with reviews & variants
│   │   │   │   ├── ProductListing.jsx      # Main catalog with search, filter & sort controls
│   │   │   │   ├── ProfilePage.jsx         # User account, order history, addresses & wishlist
│   │   │   │   └── SellerPage.jsx          # Merchant onboarding & product publishing portal
│   │   │   └── LoginPage.jsx          # Dual login/registration page with Google OAuth
│   │   ├── services/
│   │   │   └── api.js                 # Centralized Axios API service with JWT interceptors
│   │   ├── App.jsx                    # Root routing configuration and role-based guards
│   │   ├── index.css                  # Global design system tokens and responsive stylesheet
│   │   └── main.jsx                   # React DOM application mount point
│   ├── package.json                   # Frontend npm dependencies and scripts
│   └── vite.config.js                 # Vite development server and build configuration
├── data/
│   └── generate_data.py               # Synthetic catalog and user interaction generator
├── docker-compose.yml                 # Redis 7 Alpine container configuration
├── inspect_db.py                      # Database inspection and record verification script
├── requirements.txt                   # Backend Python dependencies
├── seed_products.py                   # Master seed script populating 35+ realistic products & variants
└── update_catalog.py                  # Catalog update and maintenance utility
```

---

## 14. 🚀 Getting Started

### Prerequisites
- **Python 3.10+** installed on your system.
- **Node.js 18+** and **npm** installed on your system.
- **Docker Desktop** (or a local Redis 7 instance running on port `6379`).

---

### Step 1: Clone the Repository
```bash
git clone https://github.com/akhilshah179/FluxCart.git
cd FluxCart
```

---

### Step 2: Start the Redis Infrastructure
Start the in-memory cache container using Docker Compose:
```bash
docker-compose up -d
```
*Verify that Redis is running on `localhost:6379`.*

---

### Step 3: Backend Setup
1. Create and activate a Python virtual environment:
   ```bash
   # On Windows (PowerShell)
   python -m venv .venv
   .venv\Scripts\Activate.ps1

   # On macOS / Linux
   python3 -m venv .venv
   source .venv/bin/activate
   ```

2. Install backend dependencies:
   ```bash
   pip install -r requirements.txt
   ```

3. Seed the database with sample catalog products, categories, variants, and test users:
   ```bash
   python seed_products.py
   ```

4. Verify database records:
   ```bash
   python inspect_db.py
   ```

5. Start the FastAPI backend server:
   ```bash
   uvicorn backend.main:app --reload --port 8000
   ```
   *The backend API is now live at `http://localhost:8000`.*

---

### Step 4: Frontend Setup
1. Open a new terminal and navigate to the `frontend` directory:
   ```bash
   cd frontend
   ```

2. Install npm dependencies:
   ```bash
   npm install
   ```

3. Start the Vite development server:
   ```bash
   npm run dev
   ```
   *The frontend application is now accessible at `http://localhost:3000`.*

---

### Pre-Configured Test Credentials

| Role | Email | Password | Access Level |
| :--- | :--- | :--- | :--- |
| **Administrator** | `admin@fluxcart.com` | `admin123` | Full access: `/admin` AI Control Center, Live Analytics, Restock, Price Overrides |
| **Customer** | `user0@example.com` | `password123` | Storefront, Product Discovery, Cart, Buy Now, Orders, Wishlist, PDF Invoices |

---

## 15. 🔑 Environment Configuration

FluxCart is configured to run out-of-the-box with sensible defaults. To customize settings, create a `.env` file in the project root:

```env
# Security & Token Settings
SECRET_KEY=94e77353f8a00223708e1a6624f2b1c8f1a1d1d1f1f1f1f1f1f1f1
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

# Database & Cache Connection Strings
DATABASE_URL=sqlite+aiosqlite:///./test.db
REDIS_URL=redis://localhost:6379/0

# Optional Integrations
# DISCORD_WEBHOOK_URL=https://discord.com/api/webhooks/...
```

> [!NOTE]
> Never commit production secrets, private keys, or API tokens to source control. In production environments, inject environment variables directly through your hosting platform.

---

## 16. 🖥️ Platform Interface Showcase

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ 🛒 FluxCart Storefront                                      [Admin] [Cart: 3]│
├─────────────────────────────────────────────────────────────────────────────┤
│ Search: [ Apple MacBook Pro M3...               🔍 ]  All Categories ▼      │
├─────────────────────────────────────────────────────────────────────────────┤
│ 🏷️ Lightning Deals   🔥 Electronics   👕 Fashion   🏠 Home   📚 Books        │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│ ┌──────────────────────┐ ┌──────────────────────┐ ┌──────────────────────┐  │
│ │ [Image: MacBook Pro] │ │ [Image: Sony WH-1000]│ │ [Image: Nike AirMax] │  │
│ │ MacBook Pro 16" M3   │ │ Sony ANC Headphones  │ │ Nike Running Shoes   │  │
│ │ ⭐⭐⭐⭐⭐ (4.9)         │ │ ⭐⭐⭐⭐☆ (4.6)         │ │ ⭐⭐⭐⭐⭐ (4.8)         │  │
│ │ Base: $2,499.00      │ │ Base: $349.00        │ │ Base: $149.00        │  │
│ │ LIVE: $2,299.00 -8%  │ │ LIVE: $389.00 +11%   │ │ LIVE: $119.00 -20%   │  │
│ │ [Add to Cart] [Buy]  │ │ [Add to Cart] [Buy]  │ │ [Add to Cart] [Buy]  │  │
│ └──────────────────────┘ └──────────────────────┘ └──────────────────────┘  │
│                                                                             │
│ ⚡ Real-Time Price Update: "MacBook Pro 16" price adjusted to $2,299.00"    │
└─────────────────────────────────────────────────────────────────────────────┘
```

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ 🛡️ Admin AI Control Center                               [Live WebSocket: 🟢]│
├─────────────────────────────────────────────────────────────────────────────┤
│ [ Total Revenue: $48,290 ] [ Conversion Rate: 4.2% ] [ Stock Alert: 2 Crit ]│
├─────────────────────────────────────────────────────────────────────────────┤
│ 📈 Real-Time Traffic & Event Velocity (35-min sliding window)               │
│   |        /\                                                               │
│   |  /\   /  \      /\   /\_                                                │
│   |_/  \_/    \____/  \_/   \__  (Recharts Telemetry Feed)                  │
├─────────────────────────────────────────────────────────────────────────────┤
│ 🎯 Catalog Pricing & Surge Multiplier Matrix                                │
│ ┌───────────────┬────────────┬─────────────┬────────────┬─────────┬───────┐ │
│ │ Product Name  │ Base Price │ Live Price  │ Multiplier │ Clicks  │ Stock │ │
│ ├───────────────┼────────────┼─────────────┼────────────┼─────────┼───────┤ │
│ │ MacBook Pro   │ $2,499.00  │ $2,299.00   │ 0.920x     │ 142     │ 42    │ │
│ │ Sony WH-1000  │ $349.00    │ $389.00     │ 1.114x ⚡  │ 318     │ 4     │ │
│ └───────────────┴────────────┴─────────────┴────────────┴─────────┴───────┘ │
│ [ ⚡ Trigger Mass Restock ] [ Recalculate Prices ] [ Manual Override ]      │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 17. 🧪 Testing & Verification

FluxCart includes self-contained inspection and training scripts to verify data integrity, ML accuracy, and endpoint functionality:

1. **Verify Database Records & Schema Integrity:**
   ```bash
   python inspect_db.py
   ```
   *Inspects product records, categories, variants, and user accounts in SQLite.*

2. **Train and Validate ML Pricing Regressor:**
   ```bash
   python -m backend.services.ml_trainer
   ```
   *Trains the Random Forest model on synthetic market vectors, outputs $R^2$ accuracy scores, and generates `backend/services/pricing_model.joblib`.*

3. **Simulate Live Traffic (Demo Engine):**
   ```python
   # The Demo Engine (backend.services.demo_engine) simulates live user views,
   # clicks, and purchases to demonstrate dynamic price adjustments in real-time.
   ```

4. **Interactive OpenAPI Verification:**
   Visit `http://localhost:8000/docs` to execute test requests across all endpoints directly via Swagger UI.

---

## 18. 📈 Engineering Highlights

- **Asynchronous Architecture:** Built on FastAPI with async/await concurrency across all endpoints and database interactions, preventing blocking operations during background pricing tasks.
- **Microsecond In-Memory Telemetry Buffering:** High-frequency user interactions (`clicks`, `views`) increment Redis in-memory key spaces rather than issuing write queries to SQLite, reducing database contention.
- **Sub-5ms Vectorized AI Predictions:** Vectorized Pandas DataFrame inference calculates pricing multipliers across the entire product catalog in $<5\text{ms}$.
- **Zero-Polling Real-Time Updates:** Background pricing calculations and inventory updates push immediately over persistent WebSocket channels (`/ws`).
- **Server-Side Financial Security:** Checkout endpoints re-verify dynamic multipliers, address validity, and stock allocations on the backend, preventing client-side price tampering.
- **Resilient Fallback Design:** If Redis or ML model artifacts are temporarily unreachable, the pricing engine falls back to deterministic algorithmic rules without service interruption.

---

## 19. 🔮 Future Roadmap

- [ ] **PostgreSQL Migration:** Transition from SQLite to PostgreSQL with connection pooling (e.g. PgBouncer) for enhanced concurrency under heavy write loads.
- [ ] **Payment Gateway Integration:** Direct payment processing with Stripe or Razorpay webhook verification.
- [ ] **Reinforcement Learning Pricing:** Upgrade from Random Forest regression to Contextual Multi-Armed Bandits / Q-Learning to optimize long-term gross merchandise value (GMV).
- [ ] **Full-Text Fuzzy Search:** Integrate Meilisearch or Elasticsearch for typo-tolerant catalog search with facet filtering.
- [ ] **Microservices Extraction:** Decouple the Dynamic Pricing Engine into a dedicated gRPC microservice.

---

## 20. 👨‍💻 Author

**Akhil Shah**

- **GitHub:** [@akhilshah179](https://github.com/akhilshah179)
- **LinkedIn:** [Akhil Shah](https://linkedin.com/in/akhilshah)
- **Email:** [akhilshah179@gmail.com](mailto:akhilshah179@gmail.com)

---

<div align="center">
  <sub>Built with modern full-stack technologies: FastAPI, React 18, Redis, SQLAlchemy Async, and Machine Learning.</sub>
</div>
