import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import AppShell from '../layout/AppShell'
import FileDropZone from './FileDropZone'
import MetadataForm from './MetadataForm'
import ProgressSteps from './ProgressSteps'
import type { CreateReportMetadata } from '../../types'
import { useUploadFlow } from '../../hooks/useUploadFlow'

function today() {
  return new Date().toISOString().slice(0, 10)
}

export default function UploadPage() {
  const navigate = useNavigate()
  const { step, error, run, reset } = useUploadFlow()
  const [file, setFile] = useState<File | null>(null)
  const [meta, setMeta] = useState<CreateReportMetadata>({
    title: '',
    date: today(),
    participants: [],
    meeting_type: 'kakao_call',
  })

  const isProcessing = step === 'uploading' || step === 'transcribing' || step === 'generating'

  const handleSubmit = async () => {
    if (!file) return alert('녹음 파일을 선택해주세요.')
    if (!meta.title.trim()) return alert('회의 제목을 입력해주세요.')
    const report = await run(file, meta)
    if (report) navigate(`/reports/${report.id}`)
  }

  if (isProcessing) {
    return (
      <AppShell title="처리 중...">
        <ProgressSteps step={step as 'uploading' | 'transcribing' | 'generating'} />
      </AppShell>
    )
  }

  return (
    <AppShell title="새 회의록">
      <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: 20 }}>
        {error && (
          <div style={{
            background: '#fee2e2', color: 'var(--danger)', padding: 14,
            borderRadius: 'var(--radius-sm)', fontSize: 14,
          }}>
            <strong>오류:</strong> {error}
            <button
              onClick={reset}
              style={{ marginLeft: 12, background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer', textDecoration: 'underline', fontSize: 13 }}
            >
              다시 시도
            </button>
          </div>
        )}

        {/* 파일 선택 */}
        <section>
          <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--gray-700)', marginBottom: 10 }}>
            1단계: 녹음 파일 선택
          </div>
          <FileDropZone file={file} onChange={setFile} />
        </section>

        {/* 기본 정보 */}
        <section>
          <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--gray-700)', marginBottom: 10 }}>
            2단계: 기본 정보 입력
          </div>
          <MetadataForm value={meta} onChange={setMeta} />
        </section>

        {/* 제출 */}
        <button
          className="btn btn-primary btn-lg"
          onClick={handleSubmit}
          disabled={isProcessing || !file || !meta.title.trim()}
        >
          🚀 회의록 자동 생성
        </button>
      </div>
    </AppShell>
  )
}
