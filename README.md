<div align="center">

<img src="public/pench-erp-logo.png" alt="Pench Hotel & Restaurant ERP Logo" width="240" />

# Pench Hotel & Restaurant ERP

**Keyboard-First Hospitality Operations Suite with Integrated AI/ML Restaurant Demand Forecasting & Recipe BOM Intelligence**

[![React](https://img.shields.io/badge/React-18.3-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-6.0-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Node.js](https://img.shields.io/badge/Node.js-Express-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://expressjs.com/)
[![Prisma](https://img.shields.io/badge/Prisma-SQLite-2D3748?style=for-the-badge&logo=prisma&logoColor=white)](https://www.prisma.io/)
[![FastAPI](https://img.shields.io/badge/FastAPI-ML_Service-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![scikit-learn](https://img.shields.io/badge/scikit--learn-Random_Forest-F7931E?style=for-the-badge&logo=scikitlearn&logoColor=white)](https://scikit-learn.org/)
[![Socket.io](https://img.shields.io/badge/Socket.io-Real--Time-010101?style=for-the-badge&logo=socketdotio&logoColor=white)](https://socket.io/)

[How It Helps](#-how-it-helps-hotel--restaurant-operations) •
[AI & ML Engine](#-ai--machine-learning-engine-deep-dive) •
[Screenshots](#-screenshots--visual-walkthrough) •
[Architecture](#-system-architecture) •
[Quick Start](#-quick-start)

</div>

---

## 🎯 Overview

**Pench Hotel & Restaurant ERP** is a full-stack, **keyboard-first** property and restaurant management platform built for high-speed hospitality teams. It unifies **Front Desk & Room Rack**, **Reservations**, **Restaurant POS & Live Kitchen KOT**, **Recipe & Inventory Management**, **Cash Register & GST Billing**, and an isolated **Python FastAPI AI/ML Microservice** that predicts dish-level food demand and translates those forecasts into actionable raw-material procurement alerts.

---

## 💡 How It Helps Hotel & Restaurant Operations

| Operational Challenge | How Pench HotelERP Solves It | Measurable Impact |
| :--- | :--- | :--- |
| **Food Waste & Stockouts** | **AI/ML Demand Forecasting + Recipe BOM** predicts 1-day & 7-day dish portions and converts them into exact ingredient requirements (`kg`/`L`/`pcs`) with 7-day shortfall alerts. | Eliminates guesswork in daily kitchen prep and vendor purchase orders. |
| **Slow Front Desk & Billing** | **100% Keyboard-First UX** (`Alt+1..0`, `F2` Booking, `F4` Check-In, `F5` Print, `F8` Pay & Print) lets reception and cashiers operate without touching a mouse. | Faster guest check-in/check-out and shorter queues during peak hours. |
| **Kitchen–POS Disconnect** | **Real-Time Socket.io KOT Sync** pushes dining, takeaway, and room-service orders directly to kitchen stations with live status tracking (`New → Preparing → Ready → Served`). | Zero lost tickets, accurate food-costing, and instant room-folio posting. |
| **Manual Menu Digitization** | **Smart Menu OCR Modal** extracts dish names, categories, prices, veg/non-veg flags, and kitchen stations with per-item confidence scores. | Cuts new-property menu onboarding from hours to minutes. |
| **Revenue & Shift Leakage** | **Role-Based Access Control (RBAC)**, shift cash-drawer reconciliation, GST billing, and immutable audit logs track every folio adjustment and payout. | Full financial accountability across Owner, Manager, and Staff roles. |

---

## 🧠 AI & Machine Learning Engine (Deep Dive)

The centerpiece intelligence layer is an isolated **Python FastAPI ML microservice** (`ml-service/`) running alongside the Node.js/Express backend (`server/`) and surfaced in the **Restaurant Food Demand Prediction** module (`src/Components/User/Modules/DemandForecastModule.jsx`).

> [!NOTE]
> **Synthetic Demo Data Notice:**  
> Phase 1/2 uses **100% reproducible synthetic restaurant sales data** (`is_synthetic = True`, `data_source = "DEMO_SYNTHETIC"`, `dataset_label = "SYNTHETIC DEMO DATA"`). It **never** reads from or writes to the production SQLite database (`server/prisma/dev.db`). Models trained on synthetic data validate the end-to-end ML pipeline and UI integration.

### End-to-End 10-Stage ML Pipeline

```mermaid
flowchart LR
    A["1. Synthetic POS Generator<br/>(Poisson + Meal-Period)"] --> B["2. Schema & Label<br/>Validation (Pandas)"]
    B --> C["3. Clean & Daily Panel<br/>(Exclude Cancelled KOTs)"]
    C --> D["4. Leakage-Free Features<br/>(.shift(1) Lags & Rolling)"]
    D --> E["5. Chronological 80/20 Split<br/>(Cutoff: 2026-11-02)"]
    E --> F["6. Baseline (7D Mean)<br/>vs. 7. Random Forest"]
    F --> G["8. MAE / RMSE Eval<br/>(+13.37% Improvement)"]
    G --> H["9. Persist .joblib<br/>& model_metadata.json"]
    H --> I["10. Recursive 1–14D<br/>Demand Forecast"]
    I --> J["Node.js Recipe BOM<br/>Shortfall Estimator"]
```

### How Each Stage Works & Why It Matters

1. **Realistic POS Simulation (`app/ml/data_generator.py`)**
   - Generates 240 days of order lines across **11 seeded ERP menu items** (e.g., *Masala Dosa*, *Paneer Butter Masala*, *Dal Makhani*, *Butter Chicken Grand Heritage*, *Hyderabadi Dum Biryani*, *Masala Tea*, *Gulab Jamun with Rabdi*) using a deterministic seed (`seed=42`).
   - Models **Poisson daily demand** modulated by day-of-week multipliers (Friday `1.18x`, Saturday/Sunday `1.38x`, Tuesday `0.90x`), a 30-day sinusoidal seasonal wave, and simulated occupancy noise.
   - Allocates each day's demand across **Breakfast**, **Lunch**, and **Dinner** using item-specific multinomial probabilities, and injects ~3% `Cancelled` KOT lines so preprocessing must handle real-world noise.

2. **Cleaning & Complete Daily Panel (`app/ml/preprocessing.py`)**
   - Filters out `Cancelled` orders (matching `KotTicket.status == 'Cancelled'`), leaving `6,174` valid records out of `6,358` raw rows.
   - Aggregates into a complete `(order_date, food_item_id)` daily panel (`2,563` rows) so zero-sale days are explicitly represented for accurate time-series lags.

3. **Leakage-Free Feature Engineering (`app/ml/features.py`)**
   - Every lag and rolling feature is grouped by `food_item_id` sorted chronologically and strictly computed with `.shift(1)` so **only observations up to `t - 1`** are used to predict day `t`:
     - **Temporal & Lag Features**: `lag_1`, `lag_7`, `rolling_mean_7`, `rolling_std_7`
     - **Calendar Features**: `day_of_week`, `is_weekend`, `month`, `day_of_month`
     - **Item & Pricing Features**: `selling_price`, `item_code_idx`, `category_idx`

4. **Chronological Validation & Model Training (`app/ml/train.py`)**
   - Uses a **strict chronological 80/20 split** (`split_cutoff_date: 2026-11-02` — `2,046` train rows / `517` test rows) with **zero random shuffling** to prevent temporal data leakage.
   - Trains a `RandomForestRegressor` (`n_estimators=180`, `max_depth=12`, `min_samples_leaf=2`) and benchmarks it against a 7-day rolling mean baseline.

5. **Recursive Multi-Step Forecasting (`app/ml/predict.py`)**
   - Forecasts 1 to 14 days ahead (`horizon_days=7` by default). For each future day `+1 .. +7`, the predicted quantity is appended to the item's history so `lag_1`, `lag_7`, and `rolling_mean_7` update dynamically step by step.

6. **Recipe BOM Raw-Material Shortfall Estimation (`server/src/routes/ml.routes.js`)**
   - The Node.js backend intercepts the ML dish forecast and joins it with Prisma `Recipe` & `InventoryItem` records (`estimateRawMaterials`), applying unit conversions (`convertUnit`) and portion yields to output:
     - `nextDayRequired` (tomorrow's prep quantity per raw ingredient)
     - `sevenDayRequired` (weekly procurement requirement)
     - `shortfall7d` (exact reorder quantity when `sevenDayRequired > currentStock`)

### Verified Model Benchmarks (`ml-service/artifacts/model_metadata.json`)

| Model | MAE (Lower is Better) | RMSE (Lower is Better) | Improvement |
| :--- | :---: | :---: | :---: |
| **Baseline (7-Day Rolling Mean)** | `4.562` | `6.018` | — |
| **Random Forest Regressor (`n=180`)** | **`3.952`** | **`5.167`** | **+13.37% MAE Reduction** |

<details>
<summary><b>📊 Top Feature Importances (Random Forest)</b></summary>

| Rank | Feature | Importance | Role in Prediction |
| :---: | :--- | :---: | :--- |
| 1 | `rolling_mean_7` | **41.81%** | Captures recent 7-day baseline demand velocity per dish |
| 2 | `selling_price` | **27.14%** | Differentiates high-volume beverages/breads from main courses |
| 3 | `day_of_week` | **7.78%** | Captures weekday vs. weekend dining surges (+35.9% weekend lift) |
| 4 | `rolling_std_7` | **5.09%** | Measures recent demand volatility |
| 5 | `day_of_month` | **4.99%** | Captures monthly pay-cycle & seasonal wave effects |
| 6 | `lag_1` | **3.87%** | Yesterday's exact portion volume |
| 7 | `lag_7` | **3.22%** | Same-day-last-week demand anchor |

</details>

### Additional AI-Assisted Capability: Smart Menu OCR
- **`src/Components/Common/SmartMenuOCRModal.jsx`**: Accelerates restaurant onboarding by parsing menu images into structured POS items (`code`, `name`, `category`, `price`, `isVeg`, `station`, `taxRate`) with per-dish **confidence scores** (e.g., `97%–99%`) before one-click import.

---

## 📸 Screenshots & Visual Walkthrough

### 1. AI/ML Dish Demand Forecast (Next-Day & 7-Day Predictions)
Shows next-day (`193` portions) and 7-day (`1,226` portions / `₹1,84,720` projected revenue) predictions per menu item alongside live MAE/RMSE accuracy vs. baseline. Helps chefs plan daily mise-en-place without over-prepping.
![AI/ML Dish Demand Forecast](docs/screenshots/ai-demand-forecast.png)

### 2. AI/ML Raw Material Requirements (Recipe BOM Shortfall Alerts)
Translates predicted dish quantities through standardized **Recipe Bills of Materials (BOM)** into exact ingredient needs (`kg`) and flags 7-day reorder shortfalls (e.g., *Fresh Paneer*, *Boneless Chicken*, *White Butter*) before stockouts occur.
![AI/ML Raw Material Requirements](docs/screenshots/ai-raw-materials.png)

### 3. Exploratory Data Analysis (EDA) & Feature Importance Diagnostics
Surfaces dataset health (`6,174` valid records, `184` cancelled rows excluded), weekday vs. weekend lift (`+35.9%`), meal-period volume (`Dinner`, `Lunch`, `Breakfast`), and Random Forest feature importances for full model transparency.
![AI/ML EDA and Model Diagnostics](docs/screenshots/ai-eda-analytics.png)

### 4. Executive Dashboard (Keyboard-First Operations Pulse)
Unified command center displaying Room Occupancy, Today's Revenue, Restaurant POS Sales, Shift Cash, Arrivals/Departures, and live hotel activity with bottom-bar hotkey hints (`F2` Booking, `F4` Check-In, `Alt+1..0`).
![Executive Dashboard](docs/screenshots/dashboard.png)

### 5. Restaurant POS & Table Billing
High-speed touch + keyboard POS with live table status (`Available` / `Running`), Half/Full portion pricing, service charge & GST calculation, and one-key KOT firing (`F4` Send to Kitchen, `F7` Add to Room, `F8` Pay & Print).
![Restaurant POS](docs/screenshots/restaurant-pos.png)

### 6. Front Desk & Interactive Room Rack
Floor-by-floor visual room rack (`Available`, `Occupied`, `Reserved`, `Dirty`, `Under Repair`) with instant keyboard navigation, one-click check-in, housekeeping triggers, and room folio drawers.
![Front Desk Room Rack](docs/screenshots/front-desk.png)

---

## 🏗 System Architecture

```mermaid
flowchart TB
    subgraph Client["Frontend — React 18 + Vite 6 + Tailwind CSS (:5173)"]
        UI["Keyboard-First ERP Modules<br/>(Dashboard, Front Desk, POS, KOT, Inventory)"]
        MLUI["DemandForecastModule.jsx<br/>(1D/7D Forecast, BOM, EDA)"]
    end

    subgraph Backend["API Gateway — Node.js + Express + Socket.io (:4000)"]
        API["REST API & RBAC Auth (JWT + Zod)"]
        WS["Socket.io Real-Time KOT & Room Sync"]
        MLProxy["/api/ml/* Proxy + Recipe BOM Estimator"]
        ORM["Prisma ORM"]
    end

    subgraph Data["Database"]
        DB[("SQLite (dev.db)")]
    end

    subgraph ML["AI/ML Microservice — Python FastAPI (:8001)"]
        FastAPI["FastAPI /api/v1/*<br/>(X-ML-Service-Key Protected)"]
        RF["scikit-learn RandomForestRegressor<br/>(.joblib + model_metadata.json)"]
        Synth["Synthetic POS Dataset<br/>(synthetic_restaurant_sales.csv)"]
    end

    UI <--> API
    UI <--> WS
    MLUI <--> MLProxy
    API <--> ORM
    MLProxy <--> ORM
    ORM <--> DB
    MLProxy <-->|"Internal API Key"| FastAPI
    FastAPI <--> RF
    FastAPI <--> Synth
```

<details>
<summary><b>📁 Repository Structure</b></summary>

```text
HotelERP/
├── src/                        # React 18 + Tailwind CSS frontend
│   ├── Components/User/Modules/
│   │   ├── DemandForecastModule.jsx   # AI/ML Forecast, BOM & EDA UI
│   │   ├── RestaurantPOSModule.jsx    # Table Billing & POS
│   │   ├── KitchenKOTModule.jsx       # Live Kitchen Display System
│   │   ├── FrontDeskModule.jsx        # Room Rack & Check-In
│   │   └── ...                        # Reservations, Inventory, Finance, Settings
│   ├── Components/Common/SmartMenuOCRModal.jsx
│   ├── Services/               # POS-KOT sync, recipe, costing, unit conversion
│   └── Utils/useHotkeys.jsx    # Global keyboard-first navigation & shortcuts
├── server/                     # Node.js + Express + Prisma + Socket.io backend
│   ├── prisma/
│   │   ├── schema.prisma       # Multi-property ERP schema (Rooms, POS, KOT, Recipes, Inventory)
│   │   └── seed.js             # Starter property, rooms, menu, recipes & RBAC users
│   └── src/routes/
│       ├── ml.routes.js        # /api/ml/* proxy + Recipe BOM raw-material estimator
│       └── ...                 # auth, bookings, rooms, pos, kot, inventory, finance
├── ml-service/                 # Isolated Python FastAPI ML microservice
│   ├── app/
│   │   ├── api/routes.py       # /api/v1/{eda, train, model-info, forecast}
│   │   └── ml/                 # data_generator, loader, preprocessing, eda, features, train, predict
│   ├── artifacts/              # demand_rf_model.joblib & model_metadata.json
│   ├── data/                   # synthetic_restaurant_sales.csv
│   └── tests/                  # pytest suite (data generation & full ML pipeline)
└── docs/screenshots/           # README visual walkthrough assets
```

</details>

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** `>= 18` & **npm**
- **Python** `>= 3.11` (3.12 recommended)

### 1. Start the AI/ML Microservice (`:8001`)
```powershell
cd ml-service
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env
uvicorn app.main:app --port 8001
```

### 2. Start the Node.js Backend (`:4000`)
```powershell
cd server
npm install
copy .env.example .env
npm run db:generate
npm run db:push
npm run db:seed
npm run dev
```

### 3. Start the React Frontend (`:5173`)
```powershell
# From repository root
npm install
npm run dev
```

Open **`http://localhost:5173`** and navigate to **`/demand-forecast`** (or **Stock & Items → Demand Forecast**) to explore the AI/ML predictions.

> **Local Seed Demo Login** (from `server/prisma/seed.js`, for local development only):  
> Email: `rahul.sharma@abcgrand.com` | Password: `Password@123` (Owner / Admin role)

---

## 🔌 ML Service API & Testing

### Internal ML Endpoints (Proxied via Express `/api/ml/*`)

| Method | Express Endpoint | FastAPI Upstream | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/ml/health` | `GET /health` | ML service health probe |
| `GET` | `/api/ml/eda` | `GET /api/v1/eda` | Exploratory Data Analysis summary (meal periods, weekend lift) |
| `GET` | `/api/ml/model-info` | `GET /api/v1/model-info` | Trained model metrics (MAE/RMSE) & feature importances |
| `POST` | `/api/ml/train` | `POST /api/v1/train` | Retrain `RandomForestRegressor` (optionally regenerate demo data) |
| `POST` | `/api/ml/forecast` | `GET /api/v1/forecast` | 1–14 day dish forecast + Recipe BOM raw-material shortfall estimation |

### Running Tests
```powershell
# Python ML Pipeline & Data Generation Tests
cd ml-service
.\.venv\Scripts\python.exe -m pytest -v

# Node.js Backend API Tests
cd server
npm test
```

---

<div align="center">
  <sub>Built with React, Express, Prisma, Socket.io, FastAPI, and scikit-learn • Pench Hotel & Restaurant ERP</sub>
</div>
