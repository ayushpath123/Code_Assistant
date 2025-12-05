// Type definitions for the Code Assistant application

export type Language = 'c' | 'cpp' | 'python' | 'javascript'

export interface ExecuteRequest {
  language: Language
  code: string
  stdin: string
}

export interface ExecuteResponse {
  success: boolean
  output: string
  error?: string
}

export interface AssistantMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}

export interface AssistantRequest {
  message: string
  language: Language
  code?: string
  model?: string
}

export interface AssistantResponse {
  message: string
}

// Language templates for starter code
export const LANGUAGE_TEMPLATES: Record<Language, string> = {
  c: `#include <stdio.h>

int main() {
    printf("Hello from C!\\n");
    return 0;
}`,
  cpp: `#include <bits/stdc++.h>
using namespace std;

int main() {
    cout << "Hello from C++!" << endl;
    return 0;
}`,
  python: `print("Hello from Python!")`,
  javascript: `console.log("Hello from JavaScript!");`,
}

// Monaco Editor language mapping
export const MONACO_LANGUAGE_MAP: Record<Language, string> = {
  c: 'c',
  cpp: 'cpp',
  python: 'python',
  javascript: 'javascript',
}

