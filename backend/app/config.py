import os
from dotenv import load_dotenv

load_dotenv()


class Settings:
    APP_NAME: str = os.getenv("APP_NAME", "FoodWeb API")
    APP_ENV: str = os.getenv("APP_ENV", "development")
    DEBUG: bool = os.getenv("DEBUG", "True").lower() == "true"

    DATABASE_URL: str = os.getenv(
        "DATABASE_URL",
        "mysql+pymysql://root:root@localhost:3306/foodweb_db",
    )

    SECRET_KEY: str = os.getenv(
        "SECRET_KEY",
        "foodweb-dev-secret-key-change-in-production-32chars",
    )
    ALGORITHM: str = os.getenv("ALGORITHM", "HS256")
    ACCESS_TOKEN_EXPIRE_MINUTES: int = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "60"))

    FRONTEND_URL: str = os.getenv("FRONTEND_URL", "http://localhost:5173")

    EXPIRY_MODEL_PATH: str = os.getenv("EXPIRY_MODEL_PATH", "ml_models/expiry_model.joblib")
    DEMAND_MODEL_PATH: str = os.getenv("DEMAND_MODEL_PATH", "ml_models/demand_model.joblib")
    ALLOW_DEV_MOCK_PREDICTIONS: bool = (
        os.getenv("ALLOW_DEV_MOCK_PREDICTIONS", "True").lower() == "true"
    )


settings = Settings()
