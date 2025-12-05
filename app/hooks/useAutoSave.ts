'use client'

import { useEffect, useRef } from 'react'
import { Language } from '../types'

interface UseAutoSaveOptions {
  code: string
  language: Language
  enabled?: boolean
}

export function useAutoSave({ code, language, enabled = true }: UseAutoSaveOptions) {
  const lastSavedRef = useRef<string>('')
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    if (!enabled) return

    // Clear existing timeout
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current)
    }

    // Only save if code has changed
    if (code === lastSavedRef.current) return

    // Debounce save by 1 second
    saveTimeoutRef.current = setTimeout(() => {
      try {
        const data = {
          code,
          language,
          timestamp: Date.now(),
        }
        localStorage.setItem('code-assistant-autosave', JSON.stringify(data))
        lastSavedRef.current = code
        console.log('💾 Auto-saved code')
      } catch (error) {
        console.error('Failed to auto-save:', error)
      }
    }, 1000)

    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current)
      }
    }
  }, [code, language, enabled])

  // Load saved code on mount
  const loadSaved = (): { code: string; language: Language } | null => {
    try {
      const saved = localStorage.getItem('code-assistant-autosave')
      if (saved) {
        const data = JSON.parse(saved)
        // Only load if saved within last 24 hours
        if (Date.now() - data.timestamp < 24 * 60 * 60 * 1000) {
          return { code: data.code, language: data.language }
        }
      }
    } catch (error) {
      console.error('Failed to load saved code:', error)
    }
    return null
  }

  return { loadSaved }
}

