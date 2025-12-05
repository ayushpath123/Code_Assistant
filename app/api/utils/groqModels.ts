/**
 * Generate content using Groq API
 * Uses Groq's fast inference API with OpenAI-compatible format
 */
export async function generateContentWithFallback(
  apiKey: string,
  prompt: string,
  preferredModels?: string[]
): Promise<{ text: string; modelName: string } | null> {
  // Groq models - try in order of preference
  const defaultModels = [
    'llama-3.1-70b-versatile',  // Latest and most capable
    'llama-3.1-8b-instant',      // Fast and efficient
    'llama-3-70b-8192',          // Stable and reliable
    'llama-3-8b-8192',           // Fast inference
    'mixtral-8x7b-32768',        // Alternative model
  ]
  
  const modelsToTry = preferredModels && preferredModels.length > 0 
    ? preferredModels 
    : defaultModels
  
  let lastError: Error | null = null
  
  for (const modelName of modelsToTry) {
    try {
      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: modelName,
          messages: [
            {
              role: 'user',
              content: prompt,
            },
          ],
          temperature: 0.7,
          max_tokens: 2000, // Increased for better responses
        }),
      })
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(`Groq API error: ${response.status} - ${errorData.error?.message || response.statusText}`)
      }
      
      const data = await response.json()
      let text = data.choices?.[0]?.message?.content || ''
      
      if (text) {
        // Preserve formatting - only trim leading/trailing whitespace, not internal formatting
        text = text.trim()
        
        console.log(`✅ Successfully used Groq model: ${modelName}`)
        return {
          text,
          modelName,
        }
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error)
      console.log(`⚠️ Groq model ${modelName} failed: ${errorMessage}`)
      lastError = error instanceof Error ? error : new Error(String(error))
      // Continue to next model
    }
  }
  
  // If all models failed, log the last error for debugging
  if (lastError) {
    console.error('All Groq models failed. Last error:', lastError.message)
  }
  
  return null
}

