# Code Assistant Prototype

A Next.js-based code practice platform where users can write and execute code in C, C++, Python, and JavaScript, with an AI assistant for help.

## Features

- **Multi-language Support**: C, C++, Python, and JavaScript
- **Monaco Editor**: Full-featured code editor with syntax highlighting and autocompletion
- **Real Code Execution**: Integrated with Judge0 API for actual code execution
- **AI Assistant**: Powered by Groq API for intelligent code help
- **Responsive Design**: Works on desktop and mobile devices
- **Dark Theme**: Modern, minimal dark UI

## Tech Stack

- **Next.js 14** (App Router)
- **TypeScript**
- **Tailwind CSS**
- **Monaco Editor** (@monaco-editor/react)
- **Groq API** - AI Assistant (OpenAI-compatible)
- **Judge0 API** - Code Execution

## Getting Started

### Prerequisites

- Node.js 18+ and npm/yarn/pnpm

### Installation

1. Install dependencies:
```bash
npm install
# or
yarn install
# or
pnpm install
```

2. Set up environment variables:
```bash
# Copy the example file
cp .env.local.example .env.local

# Edit .env.local and add your API keys:
# - GROQ_API_KEY: Get from https://console.groq.com/
# - JUDGE0_API_URL: Use https://ce.judge0.com (free public instance)
# - JUDGE0_API_KEY: Optional, only needed for RapidAPI or self-hosted
```

3. Run the development server:
```bash
npm run dev
# or
yarn dev
# or
pnpm dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
cursor/
├── app/
│   ├── api/
│   │   ├── execute/
│   │   │   └── route.ts      # Code execution API (Judge0)
│   │   └── assistant/
│   │       └── route.ts      # AI assistant API (Groq)
│   ├── components/
│   │   ├── LanguageSelector.tsx
│   │   ├── CodeEditorPanel.tsx
│   │   ├── IOPanel.tsx
│   │   └── AssistantPanel.tsx
│   ├── layout.tsx
│   ├── page.tsx              # Main page
│   ├── types.ts              # TypeScript type definitions
│   └── globals.css
├── package.json
├── tsconfig.json
├── tailwind.config.ts
└── README.md
```

## Usage

1. **Select a Language**: Use the dropdown to choose C, C++, Python, or JavaScript
2. **Write Code**: Edit code in the Monaco editor
3. **Provide Input**: Enter stdin in the input box (if needed)
4. **Run Code**: Click the "Run Code" button to execute
5. **Get Help**: Use the AI Assistant panel on the right to ask questions

## API Configuration

### Groq API (Required for AI Assistant)

1. Get your API key from [Groq Console](https://console.groq.com/)
2. Add it to `.env.local` as `GROQ_API_KEY`

### Judge0 API (Required for Code Execution)

**Option 1: Free Public Instance (Recommended for development)**
- No API key needed
- Has rate limits
- Set in `.env.local`:
  ```
  JUDGE0_API_URL=https://ce.judge0.com
  JUDGE0_API_KEY=
  ```

**Option 2: RapidAPI (For production)**
- Requires RapidAPI subscription
- Higher rate limits
- Get key from [RapidAPI Judge0](https://rapidapi.com/judge0-official/api/judge0-ce)
- Set in `.env.local`:
  ```
  JUDGE0_API_URL=https://judge0-ce.p.rapidapi.com
  JUDGE0_API_KEY=your_rapidapi_key
  JUDGE0_USE_RAPIDAPI=true
  ```

**Option 3: Self-hosted Judge0**
- Deploy your own instance
- Full control and no rate limits
- See [Judge0 GitHub](https://github.com/judge0/judge0) for setup

## Build for Production

```bash
npm run build
npm start
```

## License

MIT

