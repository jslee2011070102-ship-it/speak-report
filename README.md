# SpeakReport - 음성 회의록 자동 생성

통화/회의 녹음 파일을 업로드하면 AI가 자동으로 한국어 회의록을 생성하는 모바일 웹 앱.

## 기능
- M4A, MP3, WAV 등 음성 파일 업로드
- OpenAI Whisper로 한국어 음성 → 텍스트 변환
- Claude AI로 구조화된 회의록 자동 생성
- 앱 내 회의록 편집
- Markdown 파일 다운로드 (기기에 저장)

## 실행 방법

### 1. 환경 설정

```bash
cd backend
cp .env.example .env
# .env 파일에 API 키 입력
```

### 2. 백엔드 실행

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

### 3. 프론트엔드 실행

```bash
cd frontend
npm install
npm run dev
# http://localhost:5173 에서 접속
```

## 환경 변수 (.env)

```
OPENAI_API_KEY=sk-...          # Whisper API용
ANTHROPIC_API_KEY=sk-ant-...   # Claude API용
```

## 사용법

1. **새 회의** 탭 → 녹음 파일 선택 → 제목/날짜/참석자 입력 → **회의록 자동 생성** 버튼
2. AI가 음성 인식 → 회의록 작성 (30초~2분 소요)
3. 생성된 회의록을 앱 내에서 수정
4. **Markdown 파일로 저장** 버튼으로 기기에 다운로드

## 지원 파일 형식

M4A (카카오톡 녹음), MP3, WAV, AAC, OGG, WebM
