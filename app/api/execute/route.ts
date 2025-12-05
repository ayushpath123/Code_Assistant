import { NextRequest, NextResponse } from 'next/server'
import { ExecuteRequest, ExecuteResponse } from '@/app/types'

/**
 * Execute API Route
 * 
 * Real code execution using Judge0 API.
 * 
 * Judge0 is a cloud-based code execution service that supports
 * multiple programming languages in a secure sandbox environment.
 * 
 * Setup:
 * 1. Get a free API key from https://rapidapi.com/judge0-official/api/judge0-ce
 * 2. Or use the public instance: https://ce.judge0.com
 * 3. Set JUDGE0_API_URL and JUDGE0_API_KEY in .env.local
 * 
 * Language IDs for Judge0:
 * - C: 50
 * - C++: 54
 * - Python: 92
 * - JavaScript (Node.js): 93
 */
export async function POST(request: NextRequest) {
  try {
    const body: ExecuteRequest = await request.json()
    const { language, code, stdin } = body

    // Validate input
    if (!language || !code) {
      return NextResponse.json(
        { success: false, output: '', error: 'Language and code are required' },
        { status: 400 }
      )
    }

    // Map our language codes to Judge0 language IDs
    const languageIdMap: Record<string, number> = {
      c: 50,        // C (GCC 9.2.0)
      cpp: 54,      // C++ (GCC 9.2.0)
      python: 92,   // Python (3.8.1)
      javascript: 93, // Node.js (12.14.0)
    }

    const languageId = languageIdMap[language]
    if (!languageId) {
      return NextResponse.json(
        { success: false, output: '', error: `Unsupported language: ${language}` },
        { status: 400 }
      )
    }

    // Get Judge0 configuration from environment variables
    const judge0Url = process.env.JUDGE0_API_URL || 'https://ce.judge0.com'
    const judge0Key = process.env.JUDGE0_API_KEY || ''
    const useRapidAPI = process.env.JUDGE0_USE_RAPIDAPI === 'true'

    // Prepare Judge0 submission
    const submissionData = {
      source_code: code,
      language_id: languageId,
      stdin: stdin || '',
      cpu_time_limit: 5,      // 5 seconds max
      memory_limit: 128000,   // 128MB max
      wall_time_limit: 10,    // 10 seconds wall time
    }

    // Submit code to Judge0
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    }

    if (useRapidAPI && judge0Key) {
      headers['X-RapidAPI-Key'] = judge0Key
      headers['X-RapidAPI-Host'] = 'judge0-ce.p.rapidapi.com'
    } else if (judge0Key) {
      headers['X-Auth-Token'] = judge0Key
    }

    const submitUrl = useRapidAPI
      ? 'https://judge0-ce.p.rapidapi.com/submissions?base64_encoded=false&wait=true'
      : `${judge0Url}/submissions?base64_encoded=false&wait=true`

    const submitResponse = await fetch(submitUrl, {
      method: 'POST',
      headers,
      body: JSON.stringify(submissionData),
    })

    if (!submitResponse.ok) {
      const errorText = await submitResponse.text()
      console.error('Judge0 submission error:', errorText)
      
      // Fallback to mock if Judge0 is unavailable
      if (submitResponse.status === 429) {
        return NextResponse.json(
          {
            success: false,
            output: '',
            error: 'Rate limit exceeded. Please try again later.',
          },
          { status: 429 }
        )
      }

      return NextResponse.json(
        {
          success: false,
          output: '',
          error: `Execution service error: ${submitResponse.statusText}`,
        },
        { status: submitResponse.status }
      )
    }

    const result = await submitResponse.json()

    // Handle Judge0 status codes
    // Status 3 = Accepted (success)
    // Other statuses indicate various errors
    if (result.status?.id === 3) {
      // Success
      return NextResponse.json<ExecuteResponse>({
        success: true,
        output: result.stdout || result.output || '',
      })
    } else {
      // Error occurred
      const errorMessages: Record<number, string> = {
        1: 'In Queue',
        2: 'Processing',
        4: 'Wrong Answer',
        5: 'Time Limit Exceeded',
        6: 'Compilation Error',
        7: 'Runtime Error (SIGSEGV)',
        8: 'Runtime Error (SIGXFSZ)',
        9: 'Runtime Error (SIGFPE)',
        10: 'Runtime Error (SIGABRT)',
        11: 'Runtime Error (NZEC)',
        12: 'Runtime Error (Other)',
        13: 'Internal Error',
        14: 'Exec Format Error',
      }

      const statusId = result.status?.id || 0
      const statusDescription = errorMessages[statusId] || 'Unknown Error'
      
      let errorOutput = `${statusDescription}\n`
      
      if (result.compile_output) {
        errorOutput += `\nCompilation Output:\n${result.compile_output}\n`
      }
      
      if (result.stderr) {
        errorOutput += `\nError Output:\n${result.stderr}\n`
      }
      
      if (result.message) {
        errorOutput += `\nMessage:\n${result.message}\n`
      }

      return NextResponse.json<ExecuteResponse>({
        success: false,
        output: '',
        error: errorOutput.trim(),
      })
    }
  } catch (error) {
    console.error('Execute API error:', error)
    
    // Fallback to mock execution if Judge0 fails
    return NextResponse.json(
      {
        success: false,
        output: '',
        error: `Execution failed: ${error instanceof Error ? error.message : 'Unknown error'}. Please check your Judge0 configuration.`,
      },
      { status: 500 }
    )
  }
}
