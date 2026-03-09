import { useRef, useState } from 'react'

interface Props {
  file: File | null
  onChange: (file: File) => void
}

const ACCEPTED = '.m4a,.mp3,.wav,.aac,.ogg,.webm,.mp4'

export default function FileDropZone({ file, onChange }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragging(false)
    const f = e.dataTransfer.files[0]
    if (f) onChange(f)
  }

  const formatSize = (bytes: number) => {
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)}KB`
    return `${(bytes / 1024 / 1024).toFixed(1)}MB`
  }

  return (
    <div>
      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={e => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        style={{
          border: `2px dashed ${dragging ? 'var(--primary)' : file ? 'var(--success)' : 'var(--gray-300)'}`,
          borderRadius: 'var(--radius)',
          padding: '32px 20px',
          textAlign: 'center',
          cursor: 'pointer',
          background: dragging ? 'var(--primary-light)' : file ? '#f0fdf4' : 'var(--gray-50)',
          transition: 'all .15s',
        }}
      >
        {file ? (
          <div>
            <div style={{ fontSize: 40, marginBottom: 8 }}>🎵</div>
            <div style={{ fontWeight: 600, color: 'var(--gray-800)', fontSize: 15, marginBottom: 4 }}>
              {file.name}
            </div>
            <div style={{ color: 'var(--gray-500)', fontSize: 13 }}>{formatSize(file.size)}</div>
            <button
              style={{ marginTop: 10, background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', fontSize: 13 }}
              onClick={e => { e.stopPropagation(); inputRef.current?.click() }}
            >
              다른 파일 선택
            </button>
          </div>
        ) : (
          <div>
            <div style={{ fontSize: 48, marginBottom: 12 }}>🎙️</div>
            <div style={{ fontWeight: 700, fontSize: 16, color: 'var(--gray-700)', marginBottom: 6 }}>
              녹음 파일을 선택하세요
            </div>
            <div style={{ color: 'var(--gray-500)', fontSize: 13, lineHeight: 1.5 }}>
              탭하여 파일 선택<br />
              <span style={{ fontSize: 12 }}>M4A, MP3, WAV, AAC 등 지원</span>
            </div>
          </div>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED}
        style={{ display: 'none' }}
        onChange={e => { const f = e.target.files?.[0]; if (f) onChange(f) }}
      />
    </div>
  )
}
