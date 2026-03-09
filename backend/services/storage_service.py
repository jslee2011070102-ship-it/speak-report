import os
from pathlib import Path
from config import settings


def get_upload_path(report_id: str, filename: str) -> Path:
    settings.uploads_path.mkdir(parents=True, exist_ok=True)
    safe_name = Path(filename).name
    return settings.uploads_path / f"{report_id}_{safe_name}"


async def save_upload(report_id: str, filename: str, content: bytes) -> Path:
    path = get_upload_path(report_id, filename)
    path.write_bytes(content)
    return path


def delete_audio(path: Path):
    try:
        if path.exists():
            os.remove(path)
    except Exception:
        pass
