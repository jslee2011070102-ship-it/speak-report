import { useState } from 'react'
import type { Report, CreateReportMetadata } from '../types'
import * as api from '../api/client'

type Step = 'idle' | 'uploading' | 'transcribing' | 'generating' | 'done' | 'error'

interface UploadFlowState {
  step: Step
  report: Report | null
  error: string | null
}

export function useUploadFlow() {
  const [state, setState] = useState<UploadFlowState>({
    step: 'idle',
    report: null,
    error: null,
  })

  const run = async (file: File, metadata: CreateReportMetadata) => {
    setState({ step: 'uploading', report: null, error: null })

    try {
      setState(s => ({ ...s, step: 'transcribing' }))
      const transcribed = await api.uploadAndTranscribe(file, metadata)
      if (transcribed.status === 'error') throw new Error(transcribed.error_message || '음성 인식 실패')

      setState(s => ({ ...s, step: 'generating', report: transcribed }))
      const done = await api.generateReport(transcribed.id)
      if (done.status === 'error') throw new Error(done.error_message || '보고서 생성 실패')

      setState({ step: 'done', report: done, error: null })
      return done
    } catch (e) {
      setState({ step: 'error', report: null, error: (e as Error).message })
      return null
    }
  }

  const reset = () => setState({ step: 'idle', report: null, error: null })

  return { ...state, run, reset }
}
