interface Props {
  step: 'uploading' | 'transcribing' | 'generating'
}

const STEPS = [
  { key: 'uploading', label: '파일 업로드', desc: '서버로 전송 중...' },
  { key: 'transcribing', label: '음성 인식', desc: 'AI가 음성을 텍스트로 변환 중... (잠시 기다려 주세요)' },
  { key: 'generating', label: '회의록 작성', desc: 'AI가 회의록을 작성 중...' },
]

const ORDER = ['uploading', 'transcribing', 'generating']

export default function ProgressSteps({ step }: Props) {
  const currentIdx = ORDER.indexOf(step)
  const current = STEPS.find(s => s.key === step)!

  return (
    <div style={{ textAlign: 'center', padding: '40px 20px' }}>
      <div className="spinner" style={{ margin: '0 auto 24px' }} />
      <div style={{ fontWeight: 700, fontSize: 18, marginBottom: 8, color: 'var(--gray-800)' }}>
        {current.label}
      </div>
      <div style={{ color: 'var(--gray-500)', fontSize: 14, lineHeight: 1.6, marginBottom: 32 }}>
        {current.desc}
      </div>

      {/* Step dots */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: 8 }}>
        {STEPS.map((s, i) => (
          <div
            key={s.key}
            style={{
              display: 'flex', alignItems: 'center', gap: 8,
            }}
          >
            <div style={{
              width: 28, height: 28, borderRadius: '50%',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 12, fontWeight: 700,
              background: i < currentIdx ? 'var(--success)' : i === currentIdx ? 'var(--primary)' : 'var(--gray-200)',
              color: i <= currentIdx ? '#fff' : 'var(--gray-500)',
            }}>
              {i < currentIdx ? '✓' : i + 1}
            </div>
            {i < STEPS.length - 1 && (
              <div style={{ width: 24, height: 2, background: i < currentIdx ? 'var(--success)' : 'var(--gray-200)' }} />
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
