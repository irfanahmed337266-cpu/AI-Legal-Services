from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    APP_NAME: str = "AI Family Legal Assistance Pakistan"
    ENVIRONMENT: str = "development"
    SECRET_KEY: str = "change-me-in-dev"
    DATABASE_URL: str
    FRONTEND_URL: str = "http://localhost:5173"
    AI_PROVIDER: str = "mock"
    AI_API_KEY: str = ""
    WHATSAPP_MODE: str = "manual"

    model_config = SettingsConfigDict(
        env_file=("../.env", ".env"),
        extra="ignore",
    )


settings = Settings()
