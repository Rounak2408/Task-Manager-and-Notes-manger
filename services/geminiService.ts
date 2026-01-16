
import { GoogleGenAI, Type } from "@google/genai";
import { Priority, AIAnalysisResult } from "../types";

// Get API key from environment variable (set via Vite config)
const getApiKey = () => {
  // Try multiple possible environment variable names
  // @ts-ignore - Vite injects these at build time
  const apiKey = ((import.meta as any).env?.VITE_GEMINI_API_KEY || 
                  (import.meta as any).env?.GEMINI_API_KEY || 
                  process.env.GEMINI_API_KEY ||
                  process.env.API_KEY ||
                  (window as any).__GEMINI_API_KEY__ || 
                  '').trim();
  
  if (!apiKey) {
    console.warn('Gemini API key not found. Please set GEMINI_API_KEY in your .env file or .env.local');
  }
  
  return apiKey;
};

const apiKey = getApiKey();
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

export const geminiService = {
  async analyzeTask(title: string, description: string): Promise<AIAnalysisResult> {
    if (!ai) {
      throw new Error('Gemini API key is not configured. Please set GEMINI_API_KEY in your environment variables.');
    }
    
    try {
      const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Analyze this task and provide structured feedback:
      Title: ${title}
      Description: ${description}`,
      config: {
        systemInstruction: "You are a productivity expert. Analyze the task, suggest a priority level (low, medium, high), provide a brief reasoning, and break it down into 3-5 actionable subtasks.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            suggestedPriority: {
              type: Type.STRING,
              description: 'Priority level: low, medium, or high'
            },
            reasoning: {
              type: Type.STRING,
              description: 'Brief explanation for the priority'
            },
            subtasks: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'List of actionable subtasks'
            }
          },
          required: ['suggestedPriority', 'reasoning', 'subtasks']
        }
      }
    });

      let result;
      try {
        const responseText = response.text?.trim() || '';
        if (!responseText) {
          throw new Error('Empty response from AI');
        }
        result = JSON.parse(responseText);
      } catch (parseError: any) {
        console.error('JSON Parse Error:', parseError, 'Response:', response.text);
        throw new Error(`Failed to parse AI response: ${parseError?.message || 'Invalid JSON'}`);
      }
      
      if (!result || typeof result !== 'object') {
        throw new Error('Invalid AI response format');
      }
      
      return {
        suggestedPriority: result.suggestedPriority as Priority,
        reasoning: result.reasoning || 'No reasoning provided',
        subtasks: Array.isArray(result.subtasks) ? result.subtasks : []
      };
    } catch (error: any) {
      console.error('Gemini API Error:', error);
      throw new Error(error?.message || 'Failed to analyze task. Please check your API key and try again.');
    }
  },

  async summarizeProductivity(tasks: any[]): Promise<string> {
    if (!ai) {
      throw new Error('Gemini API key is not configured. Please set GEMINI_API_KEY in your environment variables.');
    }
    
    try {
      const taskSummary = tasks.map(t => `${t.title} (${t.status})`).join(', ');
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Here is my current task list: ${taskSummary}. Provide a short, motivational summary of my progress and one tip for improvement.`,
      });
      return response.text;
    } catch (error: any) {
      console.error('Gemini API Error:', error);
      throw new Error(error?.message || 'Failed to generate summary. Please check your API key and try again.');
    }
  },

  async improveNotes(notes: string, retries = 3): Promise<string> {
    if (!ai) {
      throw new Error('Gemini API key is not configured. Please set GEMINI_API_KEY in your environment variables.');
    }
    
    try {
      console.log('Calling Gemini API for notes improvement...');
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Improve these notes: ${notes}`,
        config: {
          systemInstruction: "Improve grammar, clarity, and organization. Keep original meaning.",
          maxOutputTokens: 1000,
        },
      });
      
      let result = response.text?.trim() || '';
      console.log('Gemini API response:', result);
      
      if (!result || result.length === 0) {
        if (retries > 0) {
          console.log(`Empty response, retrying... (${retries} attempts left)`);
          await new Promise(resolve => setTimeout(resolve, 1000));
          return this.improveNotes(notes, retries - 1);
        }
        // Return original notes if improvement fails
        return notes;
      }
      
      return result;
    } catch (error: any) {
      console.error('Gemini API Error Details:', error);
      
      const errorCode = error?.error?.code || error?.code;
      const errorMessage = error?.error?.message || error?.message || error?.toString();
      
      if ((errorCode === 503 || errorMessage?.toLowerCase().includes('overloaded')) && retries > 0) {
        console.log(`Model overloaded, retrying... (${retries} attempts left)`);
        await new Promise(resolve => setTimeout(resolve, 2000));
        return this.improveNotes(notes, retries - 1);
      }
      
      if (errorCode === 503 || errorMessage?.toLowerCase().includes('overloaded')) {
        throw new Error('Gemini AI model is currently overloaded. Please wait a few seconds and try again. This is a temporary issue.');
      }
      
      if (errorCode === 401 || errorMessage?.toLowerCase().includes('api key')) {
        throw new Error('Invalid API key. Please check your GEMINI_API_KEY in .env.local file.');
      }
      
      const errorMsg = errorMessage || 'Unknown error occurred';
      throw new Error(`Failed to improve notes: ${errorMsg}. Please try again in a few moments.`);
    }
  },

  async summarizeNotes(notes: string, retries = 3): Promise<string> {
    if (!ai) {
      throw new Error('Gemini API key is not configured. Please set GEMINI_API_KEY in your environment variables.');
    }
    
    try {
      console.log('Calling Gemini API for notes summarization...');
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Summarize: ${notes}`,
        config: {
          systemInstruction: "Create a concise summary with key points.",
          maxOutputTokens: 300,
        },
      });
      
      let result = response.text?.trim() || '';
      console.log('Gemini API response:', result);
      
      if (!result || result.length === 0) {
        if (retries > 0) {
          console.log(`Empty response, retrying... (${retries} attempts left)`);
          await new Promise(resolve => setTimeout(resolve, 1000));
          return this.summarizeNotes(notes, retries - 1);
        }
        // Return first 100 chars as fallback summary
        return notes.length > 100 ? notes.substring(0, 100) + '...' : notes;
      }
      
      return result;
    } catch (error: any) {
      console.error('Gemini API Error Details:', error);
      
      const errorCode = error?.error?.code || error?.code;
      const errorMessage = error?.error?.message || error?.message || error?.toString();
      
      if ((errorCode === 503 || errorMessage?.toLowerCase().includes('overloaded')) && retries > 0) {
        console.log(`Model overloaded, retrying... (${retries} attempts left)`);
        await new Promise(resolve => setTimeout(resolve, 2000));
        return this.summarizeNotes(notes, retries - 1);
      }
      
      if (errorCode === 503 || errorMessage?.toLowerCase().includes('overloaded')) {
        throw new Error('Gemini AI model is currently overloaded. Please wait a few seconds and try again. This is a temporary issue.');
      }
      
      if (errorCode === 401 || errorMessage?.toLowerCase().includes('api key')) {
        throw new Error('Invalid API key. Please check your GEMINI_API_KEY in .env.local file.');
      }
      
      const errorMsg = errorMessage || 'Unknown error occurred';
      throw new Error(`Failed to summarize notes: ${errorMsg}. Please try again in a few moments.`);
    }
  },

  async generateIdeasFromNotes(notes: string, retries = 3): Promise<string> {
    if (!ai) {
      throw new Error('Gemini API key is not configured. Please set GEMINI_API_KEY in your environment variables.');
    }
    
    // Shorter, more direct prompt for faster response
    const shortNotes = notes.length > 200 ? notes.substring(0, 200) + '...' : notes;
    
    try {
      console.log('Calling Gemini API for ideas generation...');
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Notes: "${shortNotes}". Generate 5-7 ideas, suggestions, or motivational content. Format as numbered list.`,
        config: {
          systemInstruction: "Generate practical ideas based on notes. If notes mention 'shyari' or poetry, generate motivational shayari. Be concise and actionable.",
          maxOutputTokens: 500, // Limit response length for faster generation
        },
      });
      
      let result = response.text?.trim() || '';
      console.log('Gemini API response:', result);
      
      // If empty response, retry with shorter wait
      if (!result || result.length === 0) {
        if (retries > 0) {
          console.log(`Empty response, retrying... (${retries} attempts left)`);
          await new Promise(resolve => setTimeout(resolve, 1000)); // Shorter wait
          return this.generateIdeasFromNotes(notes, retries - 1);
        }
        // Fallback response if all retries fail
        return this.getFallbackIdeas(notes);
      }
      
      return result;
    } catch (error: any) {
      console.error('Gemini API Error Details:', error);
      
      // Check if it's a 503 or overloaded error
      const errorCode = error?.error?.code || error?.code;
      const errorMessage = error?.error?.message || error?.message || error?.toString();
      
      if ((errorCode === 503 || errorMessage?.toLowerCase().includes('overloaded')) && retries > 0) {
        console.log(`Model overloaded, retrying... (${retries} attempts left)`);
        // Wait 2 seconds before retry
        await new Promise(resolve => setTimeout(resolve, 2000));
        return this.generateIdeasFromNotes(notes, retries - 1);
      }
      
      // Handle specific error types
      if (errorCode === 503 || errorMessage?.toLowerCase().includes('overloaded')) {
        throw new Error('Gemini AI model is currently overloaded. Please wait a few seconds and try again. This is a temporary issue.');
      }
      
      if (errorCode === 401 || errorMessage?.toLowerCase().includes('api key')) {
        throw new Error('Invalid API key. Please check your GEMINI_API_KEY in .env.local file.');
      }
      
      const errorMsg = errorMessage || 'Unknown error occurred';
      
      // If retries left, try again
      if (retries > 0 && !errorCode) {
        console.log(`Error occurred, retrying... (${retries} attempts left)`);
        await new Promise(resolve => setTimeout(resolve, 1000));
        return this.generateIdeasFromNotes(notes, retries - 1);
      }
      
      // Return fallback if all retries exhausted
      if (retries === 0) {
        console.log('All retries exhausted, returning fallback');
        return this.getFallbackIdeas(notes);
      }
      
      throw new Error(`Failed to generate ideas: ${errorMsg}. Please try again in a few moments.`);
    }
  },

  // Fallback function to provide basic ideas when AI fails
  getFallbackIdeas(notes: string): string {
    const lowerNotes = notes.toLowerCase();
    let ideas = '';
    
    if (lowerNotes.includes('shyari') || lowerNotes.includes('shayari') || lowerNotes.includes('poetry')) {
      ideas = `1. Create motivational shayari about perseverance and success
2. Write shayari about self-belief and confidence
3. Compose shayari on achieving dreams
4. Develop shayari about overcoming challenges
5. Create inspirational poetry about growth`;
    } else if (lowerNotes.includes('task') || lowerNotes.includes('work')) {
      ideas = `1. Break down into smaller actionable steps
2. Set specific deadlines for each task
3. Prioritize tasks by importance
4. Create a daily schedule
5. Track progress regularly`;
    } else {
      ideas = `1. Expand on the main idea from your notes
2. Create actionable steps based on your thoughts
3. Set specific goals related to your notes
4. Research more about the topic
5. Share your ideas with others for feedback`;
    }
    
    return `Here are some ideas based on your notes:\n\n${ideas}\n\n(Note: AI response was unavailable, these are general suggestions)`;
  }
};
