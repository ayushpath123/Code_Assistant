import { NextRequest, NextResponse } from 'next/server'
import { generateContentWithFallback } from '../utils/groqModels'
import { AssistantRequest, AssistantResponse } from '@/app/types'

/**
 * Assistant API Route
 * 
 * Real AI assistant using Groq API.
 * 
 * Setup:
 * 1. Get API key from https://console.groq.com/
 * 2. Set GROQ_API_KEY in .env.local
 * 
 * The assistant provides code help, debugging assistance, and explanations.
 */
export async function POST(request: NextRequest) {
  try {
    const body: AssistantRequest = await request.json()
    const { message, language, code, model } = body

    if (!message) {
      return NextResponse.json(
        { message: 'Please provide a message.' },
        { status: 400 }
      )
    }

    // Get Groq API key from environment
    const apiKey = process.env.GROQ_API_KEY

    if (!apiKey) {
      return NextResponse.json(
        {
          message: 'Groq API key is not configured. Please set GROQ_API_KEY in your environment variables.',
        },
        { status: 500 }
      )
    }

    // Build the prompt with context - handle both code questions and normal chats
    // Check if the message is actually code-related (not just if code exists)
    const hasCode = code && code.trim().length > 0
    const messageLower = message.toLowerCase().trim()
    
    // Keywords that indicate a code-related question
    const codeKeywords = [
      'code', 'function', 'error', 'bug', 'debug', 'syntax', 'variable', 'loop',
      'class', 'method', 'import', 'compile', 'run', 'execute', 'program', 'script',
      'indent', 'syntax error', 'runtime', 'exception', 'fix', 'why isn\'t', 'how to',
      'explain this', 'what does', 'improve', 'optimize', 'refactor'
    ]
    
    const isCodeQuestion = hasCode && codeKeywords.some(keyword => messageLower.includes(keyword))
    
    let prompt = `You are a helpful AI assistant for a code practice platform. `
    
    if (isCodeQuestion && hasCode) {
      // User is asking about their code
      prompt += `The user is currently working in ${language.toUpperCase()} and has a question about their code.\n\n`
      prompt += `Here is their current code:\n\`\`\`${language}\n${code}\n\`\`\`\n\n`
      prompt += `User's question: ${message}\n\n`
      prompt += `Please provide a helpful response focused on:\n`
      prompt += `- Debugging help if they're having errors\n`
      prompt += `- Code explanations and best practices\n`
      prompt += `- Suggestions for improvement\n`
      prompt += `- Language-specific tips for ${language.toUpperCase()}\n\n`
    } else {
      // Normal chat - don't include code context unless explicitly asked
      prompt += `The user said: ${message}\n\n`
      prompt += `Please provide a helpful, friendly, and conversational response. You can:\n`
      prompt += `- Answer general questions\n`
      prompt += `- Have a normal conversation\n`
      prompt += `- Help with coding concepts if asked\n`
      prompt += `- Provide explanations about programming if relevant\n\n`
      prompt += `Keep your response natural and conversational. Don't assume they want code help unless they explicitly ask about code.\n\n`
    }
    
    prompt += `Keep your response clear, well-formatted, and preserve code indentation when showing code examples.`

    // Map model selection to actual model names
    const modelMap: Record<string, string[]> = {
      'groq-llama-3.1-70b': ['llama-3.1-70b-versatile'],
      'groq-llama-3.1-8b': ['llama-3.1-8b-instant'],
      'groq-llama-3-70b': ['llama-3-70b-8192'],
      'groq-llama-3-8b': ['llama-3-8b-8192'],
      'groq-mixtral': ['mixtral-8x7b-32768'],
      'gemini-pro': [], // Will be handled separately if needed
    }

    // Generate response using helper function with model selection
    const modelsToTry = model && modelMap[model] ? modelMap[model] : undefined
    const result = await generateContentWithFallback(apiKey, prompt, modelsToTry)
    
    if (!result) {
      return NextResponse.json(
        {
          message: 'No available Groq models found. Please check:\n1. Your API key is valid\n2. You have access to Groq API\n3. Try creating a new API key from https://console.groq.com/',
        },
        { status: 500 }
      )
    }
    
    const text = result.text
    console.log(`✅ Successfully used model: ${result.modelName}`)

    return NextResponse.json<AssistantResponse>({
      message: text,
    })
  } catch (error) {
    console.error('Assistant API error:', error)

    // Provide helpful error messages
    if (error instanceof Error) {
      if (error.message.includes('API_KEY') || error.message.includes('401') || error.message.includes('Unauthorized')) {
        return NextResponse.json(
          {
            message: 'Invalid Groq API key. Please check your GROQ_API_KEY environment variable.',
          },
          { status: 401 }
        )
      }

      if (error.message.includes('quota') || error.message.includes('rate limit') || error.message.includes('429')) {
        return NextResponse.json(
          {
            message: 'API quota exceeded. Please try again later or check your Groq API usage limits.',
          },
          { status: 429 }
        )
      }
    }

    return NextResponse.json(
      {
        message: `Sorry, I encountered an error: ${error instanceof Error ? error.message : 'Unknown error'}. Please try again.`,
      },
      { status: 500 }
    )
  }
}
