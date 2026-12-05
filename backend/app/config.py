from functools import lru_cache
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "ORBIT AI Intelligence API"
    database_url: str = "sqlite:///./orbit.db"

    # LLM Provider: openai | anthropic | gemini | mock
    llm_provider: str = "mock"
    llm_api_key: str = ""
    llm_model: str = ""
    llm_base_url: str = ""

    # Supabase Auth & Postgres
    supabase_url: str = ""
    supabase_anon_key: str = ""

    # Pipeline
    enable_scheduler: bool = True
    ingest_interval_minutes: int = 360
    cors_origins: str = "http://localhost:3000,http://127.0.0.1:3000"

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @property
    def sqlalchemy_database_url(self) -> str:
        url = self.database_url.strip()
        if url.startswith("postgres://"):
            return url.replace("postgres://", "postgresql+psycopg://", 1)
        if url.startswith("postgresql://"):
            return url.replace("postgresql://", "postgresql+psycopg://", 1)
        return url

    @property
    def cors_origin_list(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]

    @property
    def is_demo_llm(self) -> bool:
        return self.llm_provider.lower() == "mock" or not self.llm_api_key.strip()


@lru_cache
def get_settings() -> Settings:
    return Settings()
