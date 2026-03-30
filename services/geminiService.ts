const GROQ_API_KEY = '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'; // Replace with your Groq key

const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';

async function callAI(prompt: string): Promise<string> {
  const res = await fetch(GROQ_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${GROQ_API_KEY}`,
    },
    body: JSON.stringify({
      model: 'llama-3.1-8b-instant',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 256,
      temperature: 0.7,
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(`AI error: ${res.status} - ${err?.error?.message || 'Unknown'}`);
  }

  const data = await res.json();
  return data.choices?.[0]?.message?.content || 'No response from AI.';
}

export async function getWorkoutSuggestion(
  activity: string,
  recentWorkouts: { activity: string; distance: number; duration: number }[]
): Promise<string> {
  const summary = recentWorkouts.length
    ? recentWorkouts.slice(0, 3).map(w => `${w.activity}: ${w.distance}km in ${w.duration}min`).join(', ')
    : 'no recent workouts';
  const prompt = `You are a fitness coach. User wants to do ${activity} today. Recent workouts: ${summary}. Give a short motivating workout plan in 2-3 sentences. Be specific with distance or duration. No bullet points, no markdown.`;
  return callAI(prompt);
}

export async function getAICoachTip(
  totalDistance: number,
  weeklyWorkouts: number,
  favoriteActivity: string
): Promise<string> {
  const prompt = `You are a fitness coach. A user has covered ${totalDistance.toFixed(1)}km total, done ${weeklyWorkouts} workouts this week, favorite activity is ${favoriteActivity}. Give one short motivational tip in 2 sentences. No bullet points, no markdown.`;
  return callAI(prompt);
}

export async function analyzeWorkout(
  activity: string,
  distance: number,
  duration: number,
  calories: number
): Promise<string> {
  const pace = duration > 0 && distance > 0 ? (duration / distance).toFixed(1) : null;
  const prompt = `You are a fitness coach. Analyze: ${activity}, ${distance}km, ${duration} minutes, ${calories} calories${pace ? `, pace ${pace} min/km` : ''}. Give a 2 sentence positive analysis and one tip. No bullet points, no markdown.`;
  return callAI(prompt);
}
