export type MeetingType = 'kakao_call' | 'team_meeting' | 'client_call' | 'interview' | 'other'
export type ReportStatus = 'pending' | 'transcribing' | 'transcribed' | 'generating' | 'done' | 'error'

export const MEETING_TYPE_LABELS: Record<MeetingType, string> = {
  kakao_call: '카카오 통화',
  team_meeting: '팀 미팅',
  client_call: '고객 상담',
  interview: '면접',
  other: '기타',
}

export interface Report {
  id: string
  title: string
  date: string
  participants: string[]
  meeting_type: MeetingType
  status: ReportStatus
  transcript: string | null
  markdown_body: string | null
  duration_seconds: number | null
  error_message: string | null
  created_at: string
  updated_at: string
}

export interface CreateReportMetadata {
  title: string
  date: string
  participants: string[]
  meeting_type: MeetingType
}

export interface UpdateReportRequest {
  title?: string
  date?: string
  participants?: string[]
  meeting_type?: MeetingType
  markdown_body?: string
}
