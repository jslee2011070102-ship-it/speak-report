import json
from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from models import Report, CreateReportRequest, ReportStatus
import database
from services import storage_service, whisper_service

router = APIRouter()

ALLOWED_EXTENSIONS = {".m4a", ".mp3", ".wav", ".aac", ".ogg", ".webm", ".mp4"}


@router.post("/upload")
async def upload_and_transcribe(
    file: UploadFile = File(...),
    metadata: str = Form(...),
):
    # 파일 확장자 검증
    from pathlib import Path
    ext = Path(file.filename or "").suffix.lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"지원하지 않는 파일 형식입니다. 지원 형식: {', '.join(ALLOWED_EXTENSIONS)}",
        )

    # 메타데이터 파싱
    try:
        meta = CreateReportRequest(**json.loads(metadata))
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"메타데이터 오류: {e}")

    # DB에 보고서 생성
    report = Report(
        title=meta.title,
        date=meta.date,
        participants=meta.participants,
        meeting_type=meta.meeting_type,
        status=ReportStatus.transcribing,
    )
    database.create_report(report)

    # 파일 저장
    content = await file.read()
    audio_path = await storage_service.save_upload(report.id, file.filename or "audio", content)

    # Whisper 변환
    try:
        database.update_report(report.id, {"status": ReportStatus.transcribing})
        result = await whisper_service.transcribe_audio(audio_path)
    except Exception as e:
        database.update_report(report.id, {
            "status": ReportStatus.error,
            "error_message": str(e),
        })
        storage_service.delete_audio(audio_path)
        raise HTTPException(status_code=500, detail=f"음성 인식 오류: {e}")

    # 변환 후 오디오 삭제
    storage_service.delete_audio(audio_path)

    # DB 업데이트
    database.update_report(report.id, {
        "status": ReportStatus.transcribed,
        "transcript": result["text"],
        "duration_seconds": result["duration"],
    })

    updated = database.get_report(report.id)
    return updated
