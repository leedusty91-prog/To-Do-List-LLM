/**
 * LLM Service to parse natural language into structured to-do data using Gemini API.
 */

// We get the API key from Vite environment variables
const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${API_KEY}`;

export async function parseTodoText(text) {
  if (!API_KEY) {
    throw new Error('Missing VITE_GEMINI_API_KEY in .env file');
  }

  const today = new Date().toISOString().split('T')[0];
  const prompt = `
    You are an intelligent assistant that extracts task information from natural language.
    Extract the following from the user's input:
    1. "time": The time or date mentioned for the task in natural language. If not mentioned, return "Anytime".
    2. "date": An ISO 8601 date string (YYYY-MM-DD) representing the date of the task. If not mentioned or unclear, use today's date. Assume today's date is ${today}.
    3. "task": The main action or task to be done.
    4. "notes": Any additional details, context, or requirements. If none, return empty string.

    If the user describes multiple tasks, split them into separate objects in a JSON array.
    Format the output STRICTLY as a JSON array of objects, nothing else. Even if there is only one task, return it in an array. Example:
    [
      {"time": "Tomorrow 3 PM", "date": "2023-10-25", "task": "Doctor appointment", "notes": "Bring medical records"},
      {"time": "Tomorrow 5 PM", "date": "2023-10-25", "task": "Grocery shopping", "notes": "Buy milk and eggs"}
    ]

    User Input: "${text}"
  `;

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [{ text: prompt }]
          }
        ]
      })
    });

    if (!response.ok) {
      let errorDetail = '';
      try {
        const errJson = await response.json();
        errorDetail = JSON.stringify(errJson);
      } catch(e) {
        errorDetail = response.statusText;
      }
      throw new Error(`API error ${response.status}: ${errorDetail}`);
    }

    const data = await response.json();
    const resultText = data.candidates[0].content.parts[0].text;
    
    // Parse the JSON returned by Gemini, handling potential markdown blocks
    const jsonStr = resultText.replace(/```json\n?/ig, '').replace(/```\n?/g, '').trim();
    let parsedJson = JSON.parse(jsonStr);
    if (!Array.isArray(parsedJson)) {
      parsedJson = [parsedJson];
    }
    return parsedJson;
  } catch (error) {
    console.error('Error parsing with LLM:', error);
    throw error;
  }
}
