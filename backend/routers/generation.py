from fastapi import APIRouter, HTTPException
from models import ReportStatus
import database
from services import claude_service

router = APIRouter()


@router.post("/generate/{report_id}")
async def generate_report(report_id: str):
    report = database.get_report(report_id)
    if not report:
        raise HTTPException(status_code=404, detail="보고서를 찾을 수 없습니다.")
    if not report.transcript:
        raise HTTPException(status_code=400, detail="먼저 음성 인식을 완료해야 합니다.")

    database.update_report(report_id, {"status": ReportStatus.generating})

    try:
        markdown_body = await claude_service.generate_report(report)
    except Exception as e:
        database.update_report(report_id, {
            "status": ReportStatus.error,
            "error_message": str(e),
        })
        raise HTTPException(status_code=500, detail=f"보고서 생성 오류: {e}")

    updated = database.update_report(report_id, {
        "status": ReportStatus.done,
        "markdown_body": markdown_body,
    })

    return updated
