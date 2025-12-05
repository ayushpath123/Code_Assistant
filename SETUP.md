# Quick Setup Guide

## Step 1: Install Dependencies

```bash
npm install
```

## Step 2: Get Your Groq API Key

1. Go to [Groq Console](https://console.groq.com/)
2. Sign in or create an account
3. Navigate to API Keys section
4. Click "Create API Key"
5. Copy your API key

## Step 3: Configure Environment Variables

Create a `.env.local` file in the root directory:

```bash
# Required: Groq API Key
GROQ_API_KEY=your_groq_api_key_here

# Required: Judge0 Configuration (use free public instance)
JUDGE0_API_URL=https://ce.judge0.com
JUDGE0_API_KEY=

# Optional: If using RapidAPI for Judge0
# JUDGE0_USE_RAPIDAPI=true
```

**Important:** Replace `your_groq_api_key_here` with your actual Groq API key!

## Step 4: Run the Development Server

```bash
npm run dev
```

## Step 5: Open in Browser

Navigate to [http://localhost:3000](http://localhost:3000)

## Troubleshooting

### "Groq API key is not configured"
- Make sure `.env.local` exists in the root directory
- Check that `GROQ_API_KEY` is set correctly
- Restart the dev server after adding environment variables

### "Execution service error"
- Judge0 free instance has rate limits
- Try again after a few seconds
- For production, consider using RapidAPI or self-hosting Judge0

### Code execution not working
- Check your internet connection (Judge0 requires internet)
- Verify `JUDGE0_API_URL` is set correctly
- Check browser console for detailed error messages

## Next Steps

- Test code execution with a simple "Hello World" program
- Try asking the AI assistant a question
- Experiment with different languages (C, C++, Python, JavaScript)


