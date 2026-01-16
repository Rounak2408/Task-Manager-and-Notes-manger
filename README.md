<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/temp/2

## Run Locally

**Prerequisites:**  Node.js

1. Install dependencies:
   ```bash
   npm install
   ```

2. Set up your Gemini API Key:
   - Copy `.env.example` to `.env.local`:
     ```bash
     cp .env.example .env.local
     ```
   - Get your API key from [Google AI Studio](https://makersuite.google.com/app/apikey)
   - Add your API key to `.env.local`:
     ```
     GEMINI_API_KEY=your_actual_api_key_here
     ```

3. Run the app:
   ```bash
   npm run dev
   ```

The app will be available at `http://localhost:3000`

## Features

- ✨ **AI-Powered Task Analysis** - Get intelligent priority suggestions and subtask breakdowns
- 🎨 **Beautiful Modern UI** - Gradient designs with smooth animations
- 📊 **Productivity Insights** - AI-generated summaries of your task progress
- 🎯 **Smart Filtering** - Filter tasks by status and priority
- 💾 **Local Storage** - All tasks are saved automatically
