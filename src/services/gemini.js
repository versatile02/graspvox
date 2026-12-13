const GEMINI_MODELS = [
  'gemini-3.5-flash-lite',
  'gemini-3.5-flash',
  'gemini-3.0-flash',
  'gemini-2.5-flash',
];
const makeEndpoint = (model) =>
  `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

export const MISSING_KEY_MESSAGE = 'AI features require VITE_GEMINI_API_KEY in .env';

export function hasGeminiEnvKey() {
  const key = (import.meta.env?.VITE_GEMINI_API_KEY || '').trim();
  return Boolean(
    key && key !== 'your_api_key_here' && key !== 'your_gemini_api_key_here'
  );
}

function getEnvApiKey() {
  const key = (import.meta.env?.VITE_GEMINI_API_KEY || '').trim();
  if (!key || key === 'your_api_key_here' || key === 'your_gemini_api_key_here') {
    throw new Error(MISSING_KEY_MESSAGE);
  }
  return key;
}

function safeParseJson(rawText) {
  const cleaned = String(rawText || '')
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();

  try {
    return JSON.parse(cleaned);
  } catch {
    // Fallback: extract first top-level JSON object or array if wrapped in prose
    const firstBrace = cleaned.indexOf('{');
    const lastBrace = cleaned.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      try {
        return JSON.parse(cleaned.slice(firstBrace, lastBrace + 1));
      } catch {
        // Continue to error
      }
    }
    throw new Error('AI returned an unexpected format. Please try again.');
  }
}

async function callGemini(prompt, { jsonMode = false, temperature = 0.4 } = {}) {
  const apiKey = getEnvApiKey();

  const body = {
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: {
      temperature,
      ...(jsonMode ? { responseMimeType: 'application/json' } : {}),
    },
  };

  let lastError = null;
  for (const model of GEMINI_MODELS) {
    let res;
    try {
      res = await fetch(`${makeEndpoint(model)}?key=${encodeURIComponent(apiKey)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
    } catch {
      throw new Error('Network error reaching Gemini API. Check your internet connection.');
    }

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const apiMsg = data?.error?.message || `Gemini API failed with HTTP ${res.status}`;
      lastError = new Error(apiMsg);
      const shouldFallback =
        res.status === 404 ||
        res.status === 429 ||
        res.status === 503 ||
        /no longer available|not found|not supported|high demand|overloaded|unavailable/i.test(
          apiMsg
        );
      if (shouldFallback) {
        await new Promise((r) => setTimeout(r, 600));
        continue;
      }
      throw lastError;
    }

    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
      throw new Error('Gemini returned an empty response. Please retry.');
    }

    return jsonMode ? safeParseJson(rawText) : rawText.trim();
  }

  throw lastError || new Error('No compatible Gemini model available for this API key.');
}

function sanitizeOptions(rawOptions, rawCorrect) {
  const opts = Array.isArray(rawOptions)
    ? rawOptions.map((o) => String(o || '').trim()).filter(Boolean).slice(0, 4)
    : [];
  if (opts.length < 2) return null;
  const candidate = String(rawCorrect || '').trim();
  const exact = opts.find((o) => o === candidate) || opts[0];
  return { options: opts, correctAnswer: exact };
}

export async function generateSkillModule(skillName, contextLabel = 'Technical Interview Prep') {
  const prompt = `You are a senior technical interviewer coaching a computer science candidate.
Generate a complete, practical interview preparation module for the skill "${skillName}" (context: ${contextLabel}).

Return STRICT JSON matching this exact schema:
{
  "description": "1-line concise description of what this module covers",
  "topics": [
    {
      "id": "kebab-case-unique-id",
      "title": "Clear interview topic title",
      "tag": "Must-Know" | "Frequently Asked" | "Tricky",
      "concept": "Clear beginner-friendly explanation with an intuitive analogy (3-4 sentences).",
      "conceptHinglish": "Natural Romanized Hinglish explanation keeping technical terms in English (e.g., HashMap, JVM, Docker, REST API).",
      "codeSnippet": "Clean practical code or architecture diagram snippet",
      "codeLanguage": "java" | "sql" | "http" | "text",
      "spokenScript": "45-60 second crisp, natural English interview answer ready to speak out loud.",
      "spokenScriptHinglish": "Short Romanized Hinglish meaning summary for understanding.",
      "crossQuestions": [
        {
          "q": "Likely interviewer follow-up question",
          "a": "Concise English answer",
          "aHinglish": "Concise Romanized Hinglish answer"
        }
      ]
    }
  ],
  "practice": [
    {
      "id": "p1",
      "title": "Hands-on coding or scenario challenge title",
      "prompt": "Clear problem statement asked in a 30-min interview",
      "hint": "Concise approach hint in English",
      "hintHinglish": "Approach hint in natural Romanized Hinglish",
      "solution": "Clean solution code or architecture/commands"
    }
  ],
  "quizzes": [
    {
      "id": "q1",
      "question": "Practical interview MCQ question",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctAnswer": "Exact string matching one of the 4 options",
      "explanation": "Why the correct answer is right (English)",
      "explanationHinglish": "Why the correct answer is right in natural Romanized Hinglish"
    }
  ]
}

Requirements:
- Include 5 topics (at least 3 "Must-Know", 1 "Frequently Asked", 1 "Tricky"), each with 2 crossQuestions.
- Include 3 practical interview challenges in "practice".
- Include 5 interview MCQs in "quizzes" where "correctAnswer" EXACTLY equals one item in "options".`;

  const generated = await callGemini(prompt, { jsonMode: true, temperature: 0.35 });
  if (!generated || !Array.isArray(generated.topics) || generated.topics.length === 0) {
    throw new Error('Generated module had no topics. Please retry.');
  }

  const slugBase =
    skillName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') || 'custom-skill';
  const stamp = Date.now().toString(36).slice(-4);

  const topics = generated.topics.map((t, idx) => ({
    id: `${slugBase}-t-${idx + 1}-${stamp}`,
    title: String(t?.title || `${skillName} Topic ${idx + 1}`),
    tag: ['Must-Know', 'Frequently Asked', 'Tricky'].includes(t?.tag)
      ? t.tag
      : 'Frequently Asked',
    concept: String(t?.concept || 'Core concept details coming soon.'),
    conceptHinglish: String(t?.conceptHinglish || ''),
    codeSnippet: String(t?.codeSnippet || ''),
    codeLanguage: ['java', 'sql', 'http', 'text'].includes(t?.codeLanguage)
      ? t.codeLanguage
      : 'text',
    spokenScript: String(
      t?.spokenScript || `In ${skillName}, ${t?.title || 'this concept'} is fundamental.`
    ),
    spokenScriptHinglish: String(t?.spokenScriptHinglish || ''),
    crossQuestions: Array.isArray(t?.crossQuestions)
      ? t.crossQuestions
          .filter((c) => c?.q && c?.a)
          .map((c) => ({
            q: String(c.q),
            a: String(c.a),
            aHinglish: String(c.aHinglish || ''),
          }))
      : [],
    mastered: false,
  }));

  const practice = Array.isArray(generated.practice)
    ? generated.practice
        .filter((p) => p?.title && p?.prompt)
        .map((p, idx) => ({
          id: `${slugBase}-p-${idx + 1}-${stamp}`,
          title: String(p.title),
          prompt: String(p.prompt),
          hint: String(p.hint || 'Break the problem into small steps.'),
          hintHinglish: String(p.hintHinglish || ''),
          solution: String(p.solution || ''),
          solved: false,
        }))
    : [];

  const quizzes = Array.isArray(generated.quizzes)
    ? generated.quizzes
        .map((q, idx) => {
          const clean = sanitizeOptions(q?.options, q?.correctAnswer);
          if (!clean || !q?.question) return null;
          return {
            id: `${slugBase}-q-${idx + 1}-${stamp}`,
            question: String(q.question),
            options: clean.options,
            correctAnswer: clean.correctAnswer,
            explanation: String(q.explanation || ''),
            explanationHinglish: String(q.explanationHinglish || ''),
          };
        })
        .filter(Boolean)
    : [];

  return {
    description: String(
      generated.description || `Interview preparation module for ${skillName}`
    ),
    topics,
    practice,
    quizzes,
  };
}

export async function generateSkillQuizzes(
  skillName,
  topicTitles = [],
  difficulty = 'Medium',
  count = 5
) {
  const prompt = `Create ${count} fresh ${difficulty}-level technical interview MCQs for the skill "${skillName}".
Topics covered in this skill: ${topicTitles.join(', ') || skillName}.

Return STRICT JSON:
{
  "quizzes": [
    {
      "question": "Practical interview question",
      "options": ["Option 1", "Option 2", "Option 3", "Option 4"],
      "correctAnswer": "Exact match of one option",
      "explanation": "Clear English explanation of why it is correct",
      "explanationHinglish": "Natural Romanized Hinglish explanation keeping technical keywords in English"
    }
  ]
}
Ensure "correctAnswer" matches one entry in "options" verbatim.`;

  const data = await callGemini(prompt, { jsonMode: true, temperature: 0.5 });
  const stamp = Date.now().toString(36);
  const rawQuizzes = Array.isArray(data?.quizzes) ? data.quizzes : [];
  return rawQuizzes
    .map((q, idx) => {
      const clean = sanitizeOptions(q?.options, q?.correctAnswer);
      if (!clean || !q?.question) return null;
      return {
        id: `ai-q-${stamp}-${idx}`,
        question: String(q.question),
        options: clean.options,
        correctAnswer: clean.correctAnswer,
        explanation: String(q.explanation || ''),
        explanationHinglish: String(q.explanationHinglish || ''),
      };
    })
    .filter(Boolean);
}

export async function translateTopicToHinglish(topic) {
  const prompt = `Translate the following interview preparation topic into simple, natural Romanized Hinglish (like an Indian senior engineer explaining clearly to a friend).
CRITICAL RULE: Keep all standard technical keywords (e.g., HashMap, JVM, REST API, ACID, Spring Boot, Garbage Collection, Big-O, Docker, SQL, JWT) in English!

Input:
- Concept: ${topic.concept}
- Spoken Script: ${topic.spokenScript}
- Cross Questions Answers: ${JSON.stringify((topic.crossQuestions || []).map((c) => c.a))}

Return STRICT JSON:
{
  "conceptHinglish": "Natural Romanized Hinglish explanation of the concept",
  "spokenScriptHinglish": "Short Romanized Hinglish meaning of the spoken script (Samajhne ke liye)",
  "crossAnswersHinglish": ["Hinglish answer 1", "Hinglish answer 2"]
}`;

  const res = await callGemini(prompt, { jsonMode: true, temperature: 0.3 });
  return {
    conceptHinglish: String(res?.conceptHinglish || ''),
    spokenScriptHinglish: String(res?.spokenScriptHinglish || ''),
    crossAnswersHinglish: Array.isArray(res?.crossAnswersHinglish)
      ? res.crossAnswersHinglish.map(String)
      : [],
  };
}

export async function translateTextToHinglish(text) {
  const prompt = `Translate this technical interview explanation into simple, natural Romanized Hinglish. Keep technical terms in English.
Text: ${text}
Return STRICT JSON: { "hinglish": "..." }`;
  const res = await callGemini(prompt, { jsonMode: true, temperature: 0.3 });
  return String(res?.hinglish || '');
}

export async function askAITeacher({ topic, mode, customQuestion, languageMode }) {
  const useHinglish = mode === 'hinglish' || languageMode === 'hinglish';
  const langInstruction = useHinglish
    ? 'Reply in simple, natural Romanized Hinglish while keeping technical keywords (HashMap, JVM, ACID, REST API, etc.) in English.'
    : 'Reply in crisp, beginner-friendly English.';

  let taskPrompt = '';
  if (mode === 'beginner') {
    taskPrompt = 'Explain this concept like I am a complete beginner with zero jargon.';
  } else if (mode === 'hinglish') {
    taskPrompt = 'Explain this topic clearly in natural Romanized Hinglish so it clicks immediately.';
  } else if (mode === 'analogy') {
    taskPrompt = 'Give a memorable real-world analogy and connect each part back to the technical concept.';
  } else if (mode === 'shorten') {
    taskPrompt = 'Shorten the "Say This in the Interview" spoken script to a sharp 30-second answer while keeping all key points.';
  } else {
    taskPrompt = `Answer the student's question clearly and directly: "${customQuestion}"`;
  }

  const prompt = `You are an encouraging Senior Engineer & Interview Coach helping a developer prepare for a 30-minute technical interview.
Topic: ${topic.title}
Concept: ${topic.concept}
Spoken Script: ${topic.spokenScript}

Task: ${taskPrompt}
Language rule: ${langInstruction}
Keep the reply concise (under 180 words), practical, and easy to remember.`;

  return callGemini(prompt, { jsonMode: false, temperature: 0.45 });
}
