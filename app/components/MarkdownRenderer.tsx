'use client'

import { useMemo } from 'react'
import { useTheme } from '../contexts/ThemeContext'

interface MarkdownRendererProps {
  content: string
  className?: string
}

/**
 * Simple Markdown Renderer Component
 * 
 * Renders basic markdown syntax:
 * - **bold** and *italic*
 * - `inline code`
 * - ```code blocks```
 */
export default function MarkdownRenderer({ content, className = '' }: MarkdownRendererProps) {
  const { isDark, isBlackWhite } = useTheme()

  const renderedContent = useMemo(() => {
    const elements: (string | JSX.Element)[] = []
    let text = content
    let key = 0

    // Process code blocks first (```code```)
    const codeBlockRegex = /```[\w]*\n?([\s\S]*?)```/g
    const codeBlocks: Array<{ start: number; end: number; code: string }> = []
    let match

    while ((match = codeBlockRegex.exec(text)) !== null) {
      codeBlocks.push({
        start: match.index,
        end: match.index + match[0].length,
        code: match[1].trim(),
      })
    }

    // Process in reverse order to maintain indices
    codeBlocks.reverse().forEach((block) => {
      const before = text.slice(0, block.start)
      const after = text.slice(block.end)
      text = before + `\0CODE_BLOCK_${key}\0` + after
      key++
    })

    // Split by code block placeholders
    const parts = text.split(/\0CODE_BLOCK_\d+\0/)
    const codeBlockCodes = codeBlocks.map(b => b.code).reverse()

    parts.forEach((part, partIndex) => {
      // Add code block if this is after a placeholder
      if (partIndex > 0) {
        const codeIndex = partIndex - 1
        elements.push(
          <pre
            key={`code-block-${codeIndex}`}
            className={`p-3 rounded-lg overflow-x-auto my-2 ${
              isDark ? 'bg-gray-900 text-gray-100' : 'bg-gray-100 text-gray-900'
            } ${isBlackWhite ? 'bg-gray-100 text-black' : ''}`}
          >
            <code className="text-sm font-mono whitespace-pre">{codeBlockCodes[codeIndex]}</code>
          </pre>
        )
      }

      // Process text part for inline markdown
      if (part) {
        let processed = part
        const textElements: (string | JSX.Element)[] = []
        let textKey = 0

        // Process inline code `code`
        const inlineCodeRegex = /`([^`\n]+)`/g
        const inlineCodes: Array<{ start: number; end: number; code: string }> = []
        let codeMatch
        while ((codeMatch = inlineCodeRegex.exec(processed)) !== null) {
          inlineCodes.push({
            start: codeMatch.index,
            end: codeMatch.index + codeMatch[0].length,
            code: codeMatch[1],
          })
        }

        // Process bold **text**
        const boldRegex = /\*\*([^*\n]+)\*\*/g
        const bolds: Array<{ start: number; end: number; text: string }> = []
        let boldMatch
        while ((boldMatch = boldRegex.exec(processed)) !== null) {
          bolds.push({
            start: boldMatch.index,
            end: boldMatch.index + boldMatch[0].length,
            text: boldMatch[1],
          })
        }

        // Process italic *text* (not **)
        const italicRegex = /(?<!\*)\*([^*\n]+)\*(?!\*)/g
        const italics: Array<{ start: number; end: number; text: string }> = []
        let italicMatch
        while ((italicMatch = italicRegex.exec(processed)) !== null) {
          italics.push({
            start: italicMatch.index,
            end: italicMatch.index + italicMatch[0].length,
            text: italicMatch[1],
          })
        }

        // Combine all matches and sort
        const allMatches = [
          ...inlineCodes.map(m => ({ ...m, type: 'code' as const })),
          ...bolds.map(m => ({ ...m, type: 'bold' as const })),
          ...italics.map(m => ({ ...m, type: 'italic' as const })),
        ].sort((a, b) => a.start - b.start)

        // Build text elements
        let currentPos = 0
        allMatches.forEach((m) => {
          // Add text before match
          if (m.start > currentPos) {
            const before = processed.slice(currentPos, m.start)
            if (before) {
              textElements.push(before)
            }
          }

          // Add match element
          if (m.type === 'code') {
            textElements.push(
              <code
                key={`inline-code-${textKey++}`}
                className={`px-1.5 py-0.5 rounded text-sm font-mono ${
                  isDark ? 'bg-gray-700 text-gray-200' : 'bg-gray-200 text-gray-800'
                } ${isBlackWhite ? 'bg-gray-200 text-black' : ''}`}
              >
                {m.code}
              </code>
            )
          } else if (m.type === 'bold') {
            textElements.push(
              <strong key={`bold-${textKey++}`} className="font-semibold">
                {m.text}
              </strong>
            )
          } else if (m.type === 'italic') {
            textElements.push(
              <em key={`italic-${textKey++}`} className="italic">
                {m.text}
              </em>
            )
          }

          currentPos = m.end
        })

        // Add remaining text
        if (currentPos < processed.length) {
          textElements.push(processed.slice(currentPos))
        }

        // Process line breaks
        const finalElements: (string | JSX.Element)[] = []
        textElements.forEach((elem, elemIndex) => {
          if (typeof elem === 'string') {
            const lines = elem.split('\n')
            lines.forEach((line, lineIndex) => {
              if (lineIndex > 0) {
                finalElements.push(<br key={`br-${textKey++}`} />)
              }
              if (line) {
                finalElements.push(line)
              }
            })
          } else {
            finalElements.push(elem)
          }
        })

        elements.push(...finalElements)
      }
    })

    return elements.length > 0 ? elements : [content]
  }, [content, isDark, isBlackWhite])

  return <div className={`${className} whitespace-pre-wrap`}>{renderedContent}</div>
}
