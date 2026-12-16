from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    APP_NAME: str = "IntelliDesk AI"
    DEBUG: bool = True
    DATABASE_URL: str

    # NVIDIA NIM hosted API configuration.
    AI_PROVIDER: str = "nvidia"
    NVIDIA_API_KEY: str = ""
    NVIDIA_BASE_URL: str = "https://integrate.api.nvidia.com/v1"
    NVIDIA_EMBEDDING_MODEL: str = "nvidia/nemotron-3.5-embed-1b"
    NVIDIA_EMBEDDING_DIMENSIONS: int = 2048
    NVIDIA_DECISION_MODEL: str = "nvidia/nemotron-3.5-decision-8b"
    NVIDIA_CHAT_MODEL: str = "nvidia/nemotron-3.5-super-vl-120b-a12b"
    NVIDIA_MIN_RETRIEVAL_SIMILARITY: float = 0.12

    DOCUMENT_STORAGE_DIR: str = "storage/documents"
    JWT_SECRET_KEY: str = "CHANGE_THIS_TO_A_LONG_RANDOM_SECRET_BEFORE_DEPLOYMENT"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 15
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7

    model_config = SettingsConfigDict(
        env_file=".env",
        extra="ignore",
    )


settings = Settings()
