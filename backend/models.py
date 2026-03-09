from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
from enum import Enum
import uuid


class MeetingType(str, Enum):
    kakao_call = "kakao_call"
    team_meeting = "team_meeting"
    client_call = "client_call"
    interview = "interview"
    other = "other"


MEETING_TYPE_LABELS = {
    MeetingType.kakao_call: "카카오 통화",
    MeetingType.team_meeting: "팀 미팅",
    MeetingType.client_call: "고객 상담",
    MeetingType.interview: "면접",
    MeetingType.other: "기타",
}


class ReportStatus(str, Enum):
    pending = "pending"
    transcribing = "transcribing"
    transcribed = "transcribed"
    generating = "generating"
    done = "done"
    error = "error"


class Report(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    date: str  # YYYY-MM-DD
    participants: list[str] = []
    meeting_type: MeetingType = MeetingType.other
    status: ReportStatus = ReportStatus.pending
    transcript: Optional[str] = None
    markdown_body: Optional[str] = None
    duration_seconds: Optional[float] = None
    error_message: Optional[str] = None
    created_at: str = Field(default_factory=lambda: datetime.now().isoformat())
    updated_at: str = Field(default_factory=lambda: datetime.now().isoformat())


class CreateReportRequest(BaseModel):
    title: str
    date: str
    participants: list[str] = []
    meeting_type: MeetingType = MeetingType.other


class UpdateReportRequest(BaseModel):
    title: Optional[str] = None
    date: Optional[str] = None
    participants: Optional[list[str]] = None
    meeting_type: Optional[MeetingType] = None
    markdown_body: Optional[str] = None


class ReportSummary(BaseModel):
    id: str
    title: str
    date: str
    participants: list[str]
    meeting_type: MeetingType
    status: ReportStatus
    duration_seconds: Optional[float]
    created_at: str
