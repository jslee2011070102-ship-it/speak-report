from fastapi import APIRouter, HTTPException
from models import UpdateReportRequest
import database

router = APIRouter()


@router.get("/reports")
async def list_reports():
    reports = database.list_reports()
    return reports


@router.get("/reports/{report_id}")
async def get_report(report_id: str):
    report = database.get_report(report_id)
    if not report:
        raise HTTPException(status_code=404, detail="보고서를 찾을 수 없습니다.")
    return report


@router.put("/reports/{report_id}")
async def update_report(report_id: str, body: UpdateReportRequest):
    report = database.get_report(report_id)
    if not report:
        raise HTTPException(status_code=404, detail="보고서를 찾을 수 없습니다.")

    updates = body.model_dump(exclude_none=True)
    updated = database.update_report(report_id, updates)
    return updated


@router.delete("/reports/{report_id}")
async def delete_report(report_id: str):
    success = database.delete_report(report_id)
    if not success:
        raise HTTPException(status_code=404, detail="보고서를 찾을 수 없습니다.")
    return {"success": True}
