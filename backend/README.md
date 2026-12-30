# FoodWeb Backend (FastAPI + MySQL + SQLAlchemy + Alembic)

Backend REST API for **FoodWeb — Smart Food. Less Waste. More Sharing.**

## Folder Structure

```text
backend/
├── alembic/                 # Database migrations
├── app/
│   ├── main.py              # FastAPI app & router registration
│   ├── config.py            # Environment settings
│   ├── database.py          # SQLAlchemy engine & session
│   ├── models/              # 12 normalized SQLAlchemy models
│   ├── schemas/             # Pydantic request/response schemas
│   ├── routes/              # REST API routers
│   ├── services/            # Business logic & ML model wrappers
│   └── security/            # Argon2 hashing, JWT, RBAC dependencies
├── ml_models/               # Drop expiry_model.joblib & demand_model.joblib here
├── tests/                   # Pytest API test suite
├── alembic.ini
├── requirements.txt
└── .env
```

## Setup & Run Instructions

### 1. Create Virtual Environment & Install Dependencies
```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

### 2. Configure MySQL Database
1. Start MySQL Server and create the database:
   ```sql
   CREATE DATABASE foodweb_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```
2. Update `DATABASE_URL` in `backend/.env` with your MySQL username & password:
   ```env
   DATABASE_URL=mysql+pymysql://root:YOUR_PASSWORD@localhost:3306/foodweb_db
   ```

### 3. Run Alembic Migrations
```powershell
alembic revision --autogenerate -m "Initial FoodWeb schema"
alembic upgrade head
```

### 4. Start the FastAPI Server
```powershell
uvicorn app.main:app --reload
```
- Swagger UI: `http://127.0.0.1:8000/docs`
- Health Check: `http://127.0.0.1:8000/health`

### 5. Run Automated Tests
```powershell
pytest -v
```
