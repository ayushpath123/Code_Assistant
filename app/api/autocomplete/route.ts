import { NextRequest, NextResponse } from 'next/server'
import { generateContentWithFallback } from '../utils/groqModels'

/**
 * Autocomplete API Route
 * 
 * Provides AI-powered code completion suggestions.
 * Uses Groq API to generate context-aware code completions.
 * 
 * This creates a Copilot-like experience where the AI suggests
 * the next lines of code based on the current context.
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { code, language, cursorLine, cursorColumn } = body

    if (!code || !language) {
      return NextResponse.json(
        { 
          suggestions: [],
          error: 'Missing required parameters: code and language are required'
        },
        { status: 400 }
      )
    }

    // Get Groq API key from environment
    const apiKey = process.env.GROQ_API_KEY

    if (!apiKey) {
      return NextResponse.json(
        { 
          suggestions: [],
          error: 'Groq API key is not configured. Please set GROQ_API_KEY in your environment variables.'
        },
        { status: 500 }
      )
    }

    // Get the current line and context
    const codeLines = code.split('\n')
    const currentLine = codeLines[cursorLine] || ''
    const beforeCursor = currentLine.substring(0, cursorColumn)
    
    // Get context (last 10 lines before cursor)
    const contextStart = Math.max(0, cursorLine - 10)
    const contextLines = codeLines.slice(contextStart, cursorLine)
    const context = contextLines.join('\n') + '\n' + beforeCursor
    
    // Detect indentation level from the current line or previous lines
    const getIndentation = (line: string): string => {
      const match = line.match(/^(\s*)/)
      return match ? match[1] : ''
    }
    
    // Try to get indentation from current line, or previous non-empty line
    let baseIndentation = getIndentation(currentLine)
    if (!baseIndentation && cursorLine > 0) {
      for (let i = cursorLine - 1; i >= 0; i--) {
        const line = codeLines[i]
        if (line && line.trim().length > 0) {
          baseIndentation = getIndentation(line)
          // For Python, if previous line ends with ':', increase indentation
          if (language === 'python' && line.trim().endsWith(':')) {
            // Add 4 spaces for Python (or detect from existing code)
            const indentSize = baseIndentation.length > 0 ? baseIndentation.length : 0
            baseIndentation = ' '.repeat(indentSize + 4)
          }
          break
        }
      }
    }

    // Build prompt for code completion
    const prompt = `You are an AI code completion assistant (like GitHub Copilot). Based on the following ${language.toUpperCase()} code context, suggest the next 1-3 lines of code that would logically follow.

IMPORTANT RULES:
1. Return ONLY the code lines, no explanations
2. Match the existing code style and indentation
3. Provide complete, syntactically correct code
4. If the context suggests a function call, complete it appropriately
5. If the context suggests a loop or conditional, complete the structure

Context:
\`\`\`${language}
${context}
\`\`\`

Suggest the next 1-3 lines of code that would logically follow:`

    // Generate completion using helper function that tries multiple models
    const result = await generateContentWithFallback(apiKey, prompt)
    
    if (!result) {
      return NextResponse.json(
        { 
          suggestions: [],
          error: 'No available Groq models found. Please check:\n1. Your API key is valid\n2. You have access to Groq API\n3. Try creating a new API key from https://console.groq.com/'
        },
        { status: 500 }
      )
    }
    
    const text = result.text.trim()
    console.log(`✅ Successfully used model: ${result.modelName}`)

    if (!text) {
      return NextResponse.json({ suggestions: [] })
    }

    // Clean up the response (remove markdown code blocks if present)
    let suggestion = text
      .replace(/```[\w]*\n?/g, '') // Remove code block markers
      .replace(/```/g, '')
      .replace(/^[^\n]*explanation[^\n]*\n?/gi, '') // Remove lines with "explanation"
      .replace(/^[^\n]*note[^\n]*\n?/gi, '') // Remove lines with "note"
      .trim()

    // Extract code lines while preserving indentation
    const suggestionLines = suggestion.split('\n')
    
    const filteredCodeLines = suggestionLines
      .filter(line => {
        const trimmed = line.trim()
        // Filter out lines that look like explanations
        return trimmed.length > 0 && 
               !trimmed.toLowerCase().startsWith('here') &&
               !trimmed.toLowerCase().startsWith('the') &&
               !trimmed.toLowerCase().startsWith('this') &&
               !trimmed.toLowerCase().startsWith('note:') &&
               !trimmed.toLowerCase().startsWith('explanation:') &&
               (trimmed.includes('(') || trimmed.includes('=') || trimmed.includes(':') || trimmed.includes('{') || trimmed.includes('[') || trimmed.match(/^\s*(def|class|if|for|while|return|print|console|import|from|#)/))
      })
      .slice(0, 3) // Max 3 suggestions

    // If no good code lines found, try to use the first few lines anyway
    const finalLines = filteredCodeLines.length > 0 ? filteredCodeLines : suggestionLines.slice(0, 3).filter(l => l.trim().length > 0)

    const suggestions = finalLines
      .map(line => {
        // Preserve the original line with indentation
        const hasIndentation = /^\s/.test(line)
        let preservedLine = line
        
        // If the line doesn't have indentation but should, add base indentation
        if (!hasIndentation && baseIndentation) {
          preservedLine = baseIndentation + line.trim()
        }
        
        // For label, show trimmed version but keep full line for insert
        const trimmed = line.trim()
        return {
          label: trimmed.substring(0, 60), // First 60 chars as label
          insert: preservedLine, // Preserve indentation in the actual insertion
          detail: `${language.toUpperCase()} AI completion`,
        }
      })
      .filter(s => s.insert.trim().length > 0)

    console.log('Generated suggestions:', suggestions)

    return NextResponse.json({
      suggestions: suggestions.length > 0 ? suggestions : [],
    })
  } catch (error) {
    console.error('Autocomplete API error:', error)
    
    // Provide helpful error messages
    if (error instanceof Error) {
      if (error.message.includes('API_KEY') || error.message.includes('API key')) {
        return NextResponse.json(
          { 
            suggestions: [],
            error: 'Invalid Groq API key. Please check your GROQ_API_KEY environment variable.'
          },
          { status: 401 }
        )
      }
      
      if (error.message.includes('quota') || error.message.includes('rate limit')) {
        return NextResponse.json(
          { 
            suggestions: [],
            error: 'API quota exceeded. Please try again later or check your Groq API usage limits.'
          },
          { status: 429 }
        )
      }
    }
    
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred'
    return NextResponse.json(
      { 
        suggestions: [],
        error: `Autocomplete API error: ${errorMessage}`
      },
      { status: 500 }
    )
  }
}

