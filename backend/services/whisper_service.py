from pathlib import Path
from openai import AsyncOpenAI
from config import settings


async def transcribe_audio(audio_path: Path) -> dict:
    """
    Whisper API로 한국어 음성 파일을 텍스트로 변환.
    Returns: { "text": str, "duration": float }
    """
    client = AsyncOpenAI(api_key=settings.openai_api_key)

    with open(audio_path, "rb") as f:
        response = await client.audio.transcriptions.create(
            model="whisper-1",
            file=f,
            language="ko",
            response_format="verbose_json",
        )

    return {
        "text": response.text,
        "duration": getattr(response, "duration", None),
    }
