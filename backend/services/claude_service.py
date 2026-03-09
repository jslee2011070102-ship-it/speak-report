from anthropic import AsyncAnthropic
from models import Report, MEETING_TYPE_LABELS
from config import settings

SYSTEM_PROMPT = """당신은 전문 회의록 작성 AI입니다.
주어진 회의 음성 텍스트를 분석하여 명확하고 구조화된 한국어 회의록을 작성합니다.
반드시 아래 템플릿 형식을 정확히 따라 Markdown으로 작성하세요."""

TEMPLATE = """# {title}

**날짜:** {date}
**참석자:** {participants}
**회의 유형:** {meeting_type}
**소요 시간:** {duration}

---

## 1. 회의 개요
[회의의 목적과 주요 결과를 1-2문장으로 요약]

## 2. 주요 논의 사항
- **[주제 1]**: [상세 내용]
- **[주제 2]**: [상세 내용]
- **[주제 3]**: [상세 내용]

## 3. 결정 사항
| 항목 | 내용 | 담당자 |
|------|------|--------|
| [결정 사항] | [상세 내용] | [담당자] |

## 4. 액션 아이템
- [ ] [할 일 1] - 담당: [이름] / 기한: [날짜 또는 미정]
- [ ] [할 일 2] - 담당: [이름] / 기한: [날짜 또는 미정]

## 5. 다음 회의
- **일시:** [날짜/시간 또는 미정]
- **안건:** [예정 안건]

---
*이 보고서는 AI가 자동 생성하였습니다. 내용을 검토 후 수정하세요.*"""


def _format_duration(seconds: float | None) -> str:
    if not seconds:
        return "미확인"
    m = int(seconds // 60)
    s = int(seconds % 60)
    return f"{m}분 {s}초" if s else f"{m}분"


async def generate_report(report: Report) -> str:
    """Claude API로 회의록 Markdown 생성."""
    client = AsyncAnthropic(api_key=settings.anthropic_api_key)

    participants = ", ".join(report.participants) if report.participants else "미입력"
    meeting_type_label = MEETING_TYPE_LABELS.get(report.meeting_type, "기타")
    duration_str = _format_duration(report.duration_seconds)

    template_filled = TEMPLATE.format(
        title=report.title,
        date=report.date,
        participants=participants,
        meeting_type=meeting_type_label,
        duration=duration_str,
    )

    user_message = f"""다음은 회의 음성을 텍스트로 변환한 내용입니다:

---
{report.transcript}
---

위 내용을 분석하여 아래 템플릿을 채워 완성된 회의록을 작성해주세요.
템플릿의 대괄호 [내용] 부분을 실제 회의 내용으로 채우고, 템플릿 구조는 그대로 유지하세요.
회의 내용에 없는 항목은 "해당 없음" 또는 "미확인"으로 표시하세요.

템플릿:
{template_filled}"""

    message = await client.messages.create(
        model="claude-sonnet-4-6",
        max_tokens=4096,
        system=SYSTEM_PROMPT,
        messages=[{"role": "user", "content": user_message}],
    )

    return message.content[0].text
