from pydantic_settings import BaseSettings
from pathlib import Path


class Settings(BaseSettings):
    openai_api_key: str = ""
    anthropic_api_key: str = ""
    data_dir: str = "./data"
    uploads_dir: str = "./data/uploads"
    max_upload_size_mb: int = 100

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"

    @property
    def data_path(self) -> Path:
        return Path(self.data_dir)

    @property
    def uploads_path(self) -> Path:
        return Path(self.uploads_dir)


settings = Settings()
