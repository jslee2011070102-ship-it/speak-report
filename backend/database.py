import json
from pathlib import Path
from filelock import FileLock
from datetime import datetime
from typing import Optional
from models import Report

DB_PATH = Path("./data/reports.json")
LOCK_PATH = Path("./data/reports.json.lock")


def _load() -> dict:
    if not DB_PATH.exists():
        return {}
    with open(DB_PATH, "r", encoding="utf-8") as f:
        return json.load(f)


def _save(data: dict):
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    with open(DB_PATH, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)


def list_reports() -> list[Report]:
    with FileLock(LOCK_PATH):
        data = _load()
    reports = [Report(**v) for v in data.values()]
    return sorted(reports, key=lambda r: r.created_at, reverse=True)


def get_report(report_id: str) -> Optional[Report]:
    with FileLock(LOCK_PATH):
        data = _load()
    if report_id not in data:
        return None
    return Report(**data[report_id])


def create_report(report: Report) -> Report:
    with FileLock(LOCK_PATH):
        data = _load()
        data[report.id] = report.model_dump()
        _save(data)
    return report


def update_report(report_id: str, updates: dict) -> Optional[Report]:
    with FileLock(LOCK_PATH):
        data = _load()
        if report_id not in data:
            return None
        updates["updated_at"] = datetime.now().isoformat()
        data[report_id].update(updates)
        _save(data)
        return Report(**data[report_id])


def delete_report(report_id: str) -> bool:
    with FileLock(LOCK_PATH):
        data = _load()
        if report_id not in data:
            return False
        del data[report_id]
        _save(data)
    return True
