import { useState } from 'react'
import type { CreateReportMetadata, MeetingType } from '../../types'
import { MEETING_TYPE_LABELS } from '../../types'

interface Props {
  value: CreateReportMetadata
  onChange: (v: CreateReportMetadata) => void
}

export default function MetadataForm({ value, onChange }: Props) {
  const [participantInput, setParticipantInput] = useState('')

  const update = (partial: Partial<CreateReportMetadata>) =>
    onChange({ ...value, ...partial })

  const addParticipant = (raw: string) => {
    const names = raw.split(/[,，\s]+/).map(s => s.trim()).filter(Boolean)
    if (names.length === 0) return
    const next = [...new Set([...value.participants, ...names])]
    update({ participants: next })
    setParticipantInput('')
  }

  const removeParticipant = (name: string) =>
    update({ participants: value.participants.filter(p => p !== name) })

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* 제목 */}
      <div className="form-group">
        <label className="form-label">회의 제목 *</label>
        <input
          className="form-input"
          placeholder="예: 마케팅팀 주간 회의"
          value={value.title}
          onChange={e => update({ title: e.target.value })}
        />
      </div>

      {/* 날짜 */}
      <div className="form-group">
        <label className="form-label">날짜 *</label>
        <input
          className="form-input"
          type="date"
          value={value.date}
          onChange={e => update({ date: e.target.value })}
        />
      </div>

      {/* 회의 유형 */}
      <div className="form-group">
        <label className="form-label">회의 유형</label>
        <select
          className="form-select"
          value={value.meeting_type}
          onChange={e => update({ meeting_type: e.target.value as MeetingType })}
        >
          {(Object.keys(MEETING_TYPE_LABELS) as MeetingType[]).map(k => (
            <option key={k} value={k}>{MEETING_TYPE_LABELS[k]}</option>
          ))}
        </select>
      </div>

      {/* 참석자 */}
      <div className="form-group">
        <label className="form-label">참석자</label>
        <div style={{ display: 'flex', gap: 8 }}>
          <input
            className="form-input"
            style={{ flex: 1 }}
            placeholder="이름 입력 후 추가 (쉼표로 구분 가능)"
            value={participantInput}
            onChange={e => setParticipantInput(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter' || e.key === ',') {
                e.preventDefault()
                addParticipant(participantInput)
              }
            }}
          />
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => addParticipant(participantInput)}
          >
            추가
          </button>
        </div>
        {value.participants.length > 0 && (
          <div className="tag-list" style={{ marginTop: 8 }}>
            {value.participants.map(p => (
              <span key={p} className="tag">
                {p}
                <button className="tag-remove" onClick={() => removeParticipant(p)}>×</button>
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
