# HotelERP Restaurant Demand ML Service (`ml-service`)

> **Important Notice (SYNTHETIC DEMO DATA):**  
> Phase 1 uses **100% synthetic demo data** (`is_synthetic = True`, `data_source = "DEMO_SYNTHETIC"`, `dataset_label = "SYNTHETIC DEMO DATA"`).  
> It **never** reads from or writes to the production/development SQLite database (`server/prisma/dev.db`).  
> **Any model trained on synthetic data is for demonstration and pipeline validation only — it is NOT production-ready.**

---

## 1. Purpose & Architecture Overview

`ml-service` is an isolated Python **FastAPI** microservice designed to run alongside the existing Node.js/Express HotelERP backend (`server/`).

In **Phase 1**, the scope is strictly:
1. FastAPI microservice scaffolding and configuration.
2. Reproducible synthetic restaurant sales dataset generation aligned with the verified HotelERP POS, Menu, and Recipe schemas.
3. Basic unit tests for dataset generation and data validation.

---

## 2. Verified HotelERP Schema Alignment

Before generating synthetic data, the following HotelERP structures were verified in `server/prisma/schema.prisma`, `server/src/utils/seedPropertyDefaults.js`, `server/src/routes/pos.routes.js`, `server/src/routes/kot.routes.js`, and `server/src/routes/inventory.routes.js`:

- **`MenuItem` (`server/prisma/schema.prisma`, `seedPropertyDefaults.js`)**:
  - 11 seeded items (`001` Masala Dosa, `002` Idli Sambar, `005` Masala Tea, `006` Cold Coffee with Ice Cream, `101` Paneer Butter Masala, `102` Dal Makhani, `103` Butter Chicken Grand Heritage, `107` Butter Garlic Naan, `201` Subz Dum Biryani Handi, `202` Hyderabadi Dum Biryani (Chicken), `301` Gulab Jamun with Rabdi).
  - Fields: `code`, `name`, `category`, `isVeg`, `hasPortions`, `halfRate`, `rate`, `taxRate`, `station`, `inStock`, `recipeId`.
- **`PosOrder` & `KotTicket` (`pos.routes.js`, `kot.routes.js`)**:
  - `orderType`: `'Dine-In'`, `'Takeaway'`, `'Room Delivery'`, `'Aggregator'`.
  - `PosOrder.status`: `'Open'`, `'KOT Fired'`, `'New'`, `'Preparing'`, `'Ready'`, `'Served'`, `'Cancelled'`, `'Settled'`.
  - `KotTicket.status`: `'New'`, `'Preparing'`, `'Ready'`, `'Served'`, `'Cancelled'`.
- **`Recipe` (`schema.prisma`, `seed.js`, `inventory.routes.js`)**:
  - Linked to menu items via `MenuItem.recipeId` and `Recipe.linkedMenuItemCode` (e.g., `'101'` -> `Paneer Butter Masala`), with `portionMultipliersJson` (`{"Half": 0.6, "Full": 1, "Standard": 1}`) and `ingredientsJson`.

---

## 3. File-by-File Inventory

### Configuration & Service Scaffolding (Phase 1)
| File | Purpose |
| :--- | :--- |
| `requirements.txt` | Python dependencies (FastAPI, Uvicorn, Pydantic, Pandas, NumPy, scikit-learn, XGBoost, Joblib, pytest). |
| `.env.example` | Environment variable template (`ML_PORT`, `ML_ENV`, `ML_SERVICE_API_KEY`, `ML_DATA_PATH`, `ML_MODEL_PATH`, `ML_METADATA_PATH`, `ML_ALLOWED_ORIGINS`). |
| `app/__init__.py` | Marks `app` as a Python package. |
| `app/core/__init__.py` | Marks `app.core` as a Python package. |
| `app/core/config.py` | Loads `.env` and exposes `Settings` (port, API key, data/model/metadata paths, CORS origins). |
| `app/main.py` | FastAPI application entrypoint with CORS middleware, `/health` probe, and `/api/v1` router registration. |
| `app/api/__init__.py` | Marks `app.api` as a Python package. |
| `app/api/routes.py` | FastAPI `/api/v1` endpoints protected by `X-ML-Service-Key` header (EDA, train, model-info, forecast — to be wired in Phase 2/3). |

### Data & ML Pipeline Modules
| File | Purpose |
| :--- | :--- |
| `app/ml/__init__.py` | Marks `app.ml` as a Python package. |
| `app/ml/data_generator.py` | **Phase 1 Core:** Reproducible synthetic restaurant sales generator (`generate_synthetic_sales`) and schema/label validator (`validate_synthetic_dataset`) for all 11 ERP menu items. |
| `data/synthetic_restaurant_sales.csv` | Generated **SYNTHETIC DEMO DATA** CSV (240 days ending `2026-12-01`, `seed=42`). |
| `app/ml/loader.py` | Loads CSV sales datasets with Pandas and validates required ERP columns. |
| `app/ml/preprocessing.py` | Cleans raw orders (excludes `Cancelled` orders) and aggregates into a complete daily `(order_date, food_item_id)` panel. |
| `app/ml/eda.py` | Computes exploratory data analysis summaries (category breakdown, weekday vs weekend, meal-period demand). |
| `app/ml/features.py` | Builds time-series lag (`lag_1`, `lag_7`), rolling mean, and calendar features without target leakage. |
| `app/ml/train.py` | Chronological train/test split and model training (Phase 2). |
| `app/ml/predict.py` | Multi-day recursive demand forecasting (Phase 2/3). |

### Tests
| File | Purpose |
| :--- | :--- |
| `tests/test_phase1_data_generation.py` | **Phase 1 Tests:** Verifies deterministic seed reproducibility, all 11 ERP menu items, ERP schema columns, `SYNTHETIC DEMO DATA` labeling, weekday/weekend & meal-period patterns, and validation error handling. |
| `tests/test_pipeline.py` | End-to-end ML pipeline test (chronological split, no leakage, training & forecast shape). |

---

## 4. ML Concepts Implemented (Phase 1)

1. **Deterministic Simulation (`np.random.default_rng(seed)`)**:
   - Using an explicit seed (`seed=42`) and explicit `end_date` ensures identical datasets across runs for reproducible testing and auditing.
2. **Poisson Demand + Multinomial Meal-Period Allocation**:
   - Daily item demand is sampled from a Poisson distribution modulated by day-of-week multipliers (e.g., Friday `1.18x`, Saturday/Sunday `1.38x`, Tuesday `0.90x`), a 30-day sinusoidal seasonal wave, and simulated occupancy noise.
   - Each item's daily total is split across `Breakfast`, `Lunch`, and `Dinner` using item-specific multinomial probabilities (e.g., Masala Dosa weighted 78% toward Breakfast; Paneer Butter Masala weighted 98% toward Lunch/Dinner).
3. **Order Status Realism**:
   - ~3% of generated order lines are marked `Cancelled` (matching `KotTicket.status == 'Cancelled'`), with the remainder `Settled`, so downstream preprocessing must explicitly filter out cancelled orders.
4. **Strict Data Isolation**:
   - Every record carries `is_synthetic=True`, `data_source="DEMO_SYNTHETIC"`, and `dataset_label="SYNTHETIC DEMO DATA"`, and order numbers are prefixed `DEMO-ORD-`.

---

## 5. Running Phase 1 Locally

```powershell
# 1. Generate reproducible synthetic demo dataset
cd d:\HotelERP\ml-service
.\.venv\Scripts\python.exe -m app.ml.data_generator

# 2. Run Phase 1 tests
.\.venv\Scripts\python.exe -m pytest tests/test_phase1_data_generation.py -v
```
