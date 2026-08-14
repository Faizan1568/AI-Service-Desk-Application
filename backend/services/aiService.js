import { GoogleGenerativeAI } from '@google/generative-ai';
import OpenAI from 'openai';

const PRIORITIES = ['low', 'medium', 'high', 'critical'];

function parseJsonResponse(text) {
  const cleaned = text.replace(/```json\n?|\n?```/g, '').trim();
  return JSON.parse(cleaned);
}

async function callGemini(prompt) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey.includes('your_')) {
    throw new Error('🔑 GEMINI_API_KEY is not configured. Get one at https://aistudio.google.com/apikey');
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({
    model: process.env.GEMINI_MODEL || 'gemini-2.0-flash',
    generationConfig: { responseMimeType: 'application/json' },
  });

  const result = await model.generateContent(prompt);
  return result.response.text();
}

async function callOpenAI(prompt) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey || apiKey.includes('your_')) {
    throw new Error('🔑 OPENAI_API_KEY is not configured');
  }

  const openai = new OpenAI({ apiKey });
  const response = await openai.chat.completions.create({
    model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
    messages: [
      { role: 'system', content: 'You are an expert IT support engineer. Always respond with valid JSON only.' },
      { role: 'user', content: prompt },
    ],
    response_format: { type: 'json_object' },
    temperature: 0.3,
  });

  return response.choices[0].message.content;
}

async function callAI(prompt) {
  const provider = (process.env.AI_PROVIDER || 'gemini').toLowerCase();
  const text = provider === 'openai' ? await callOpenAI(prompt) : await callGemini(prompt);
  return { data: parseJsonResponse(text), provider };
}

export async function analyzeIncident(incident, knowledgeArticles) {
  const kbContext = knowledgeArticles
    .map(
      (a, i) =>
        `[Article ${i + 1}] ID: ${a._id}\nTitle: ${a.title}\nCategory: ${a.category}\nTags: ${a.tags?.join(', ') || 'none'}\nContent: ${a.content.slice(0, 500)}`
    )
    .join('\n\n');

  const prompt = `You are an AI assistant for an IT service desk. Analyze this support incident and provide actionable guidance.

INCIDENT:
Title: ${incident.title}
Description: ${incident.description}
Reporter: ${incident.reporter}
Current Status: ${incident.status}
Current Priority: ${incident.priority}

KNOWLEDGE BASE ARTICLES:
${kbContext || 'No articles available.'}

Respond with JSON in this exact structure:
{
  "summary": "2-3 sentence summary of the issue",
  "suggestedPriority": "one of: low, medium, high, critical",
  "suggestedCategory": "category name e.g. Network, Hardware, Software, Access, Email",
  "investigationSteps": ["step 1", "step 2", "step 3"],
  "rootCauseHypothesis": "likely root cause",
  "recommendedActions": ["action 1", "action 2"],
  "relatedArticleIds": ["mongodb id strings of most relevant articles, max 3"],
  "tags": ["relevant", "tags"]
}`;

  const { data, provider } = await callAI(prompt);

  if (!PRIORITIES.includes(data.suggestedPriority)) {
    data.suggestedPriority = 'medium';
  }

  return {
    summary: data.summary || '',
    suggestedPriority: data.suggestedPriority,
    suggestedCategory: data.suggestedCategory || 'General',
    investigationSteps: data.investigationSteps || [],
    rootCauseHypothesis: data.rootCauseHypothesis || '',
    recommendedActions: data.recommendedActions || [],
    relatedArticleIds: (data.relatedArticleIds || []).filter(Boolean),
    tags: data.tags || [],
    analyzedAt: new Date(),
    provider,
  };
}

export async function suggestResolution(incident, knowledgeArticles) {
  const kbContext = knowledgeArticles
    .slice(0, 5)
    .map((a) => `- ${a.title}: ${a.content.slice(0, 300)}`)
    .join('\n');

  const prompt = `You are an IT support engineer resolving a ticket. Suggest a resolution.

INCIDENT:
Title: ${incident.title}
Description: ${incident.description}
AI Analysis: ${incident.aiAnalysis?.summary || 'Not analyzed yet'}

RELEVANT KB:
${kbContext || 'None'}

Respond with JSON:
{
  "resolutionSummary": "concise resolution description",
  "resolutionSteps": ["step 1", "step 2", "step 3"],
  "preventiveMeasures": ["measure 1"]
}`;

  const { data } = await callAI(prompt);
  return {
    summary: data.resolutionSummary || '',
    steps: data.resolutionSteps || [],
    preventiveMeasures: data.preventiveMeasures || [],
  };
}

export async function findSimilarIncidents(currentIncident, allIncidents) {
  if (allIncidents.length === 0) return [];

  const incidentList = allIncidents
    .slice(0, 20)
    .map(
      (inc, i) =>
        `[${i + 1}] ID: ${inc._id}\nTitle: ${inc.title}\nDescription: ${inc.description.slice(0, 200)}\nStatus: ${inc.status}`
    )
    .join('\n\n');

  const prompt = `Find similar/duplicate support incidents to the current one.

CURRENT INCIDENT:
Title: ${currentIncident.title}
Description: ${currentIncident.description}

OTHER INCIDENTS:
${incidentList}

Respond with JSON:
{
  "similarIncidents": [
    { "id": "mongodb id", "similarityScore": 0.85, "reason": "why similar" }
  ]
}

Return max 3 most similar. Only include score > 0.5. Return empty array if none.`;

  const { data } = await callAI(prompt);
  return data.similarIncidents || [];
}
