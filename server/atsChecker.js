require('dotenv').config();

function tokenize(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(w => w.length >= 3);
}

function uniqueWords(text) {
  return [...new Set(tokenize(text))];
}

function extractSections(resumeText) {
  const text = String(resumeText || '').toLowerCase();
  const checks = [
    { key: 'contact', pass: /email|phone|linkedin|github/.test(text), note: 'Include email, phone, LinkedIn, and GitHub.' },
    { key: 'summary', pass: /summary|profile|objective/.test(text), note: 'Add a concise 2-3 line professional summary.' },
    { key: 'skills', pass: /skills|tech stack|technologies/.test(text), note: 'Add a dedicated skills section with relevant tools.' },
    { key: 'experience', pass: /experience|internship|work/.test(text), note: 'Include internships, part-time work, or relevant roles.' },
    { key: 'projects', pass: /project/.test(text), note: 'Add 2-3 technical projects with impact metrics.' },
    { key: 'education', pass: /education|bachelor|degree|university|college/.test(text), note: 'Add education details and graduation timeline.' },
  ];

  return checks;
}

function heuristicATSCheck(resumeText, jobDescription) {
  const resumeWords = uniqueWords(resumeText);
  const jdWords = uniqueWords(jobDescription);

  const resumeSet = new Set(resumeWords);
  const matchedKeywords = jdWords.filter(w => resumeSet.has(w));
  const missingKeywords = jdWords.filter(w => !resumeSet.has(w));

  const sectionChecks = extractSections(resumeText);
  const sectionPassCount = sectionChecks.filter(s => s.pass).length;

  const keywordCoverage = jdWords.length > 0 ? matchedKeywords.length / jdWords.length : 0;
  const sectionCoverage = sectionPassCount / sectionChecks.length;

  const rawScore = Math.round(keywordCoverage * 70 + sectionCoverage * 30);
  const score = Math.max(0, Math.min(100, rawScore));

  const suggestions = [];
  if (keywordCoverage < 0.45) {
    suggestions.push('Mirror more JD keywords naturally in your project bullets and skills section.');
  }
  if (sectionCoverage < 0.75) {
    suggestions.push('Your resume is missing standard ATS-friendly sections. Add the missing ones.');
  }
  if (!/\d+%|\d+\+|\d+x|\$\d+/.test(String(resumeText || ''))) {
    suggestions.push('Add measurable outcomes (%, counts, latency, revenue, user growth).');
  }
  if (!/react|node|python|java|sql|aws|docker|kubernetes|typescript/.test(String(resumeText || '').toLowerCase())) {
    suggestions.push('Add concrete tools/frameworks instead of generic wording.');
  }

  const sectionFeedback = sectionChecks.map(s => ({
    section: s.key,
    status: s.pass ? 'present' : 'missing',
    recommendation: s.pass ? 'Looks good.' : s.note,
  }));

  return {
    score,
    matchedKeywords: matchedKeywords.slice(0, 25),
    missingKeywords: missingKeywords.slice(0, 25),
    sectionFeedback,
    suggestions: suggestions.slice(0, 6),
    summary: `Estimated ATS match is ${score}%. Improve keyword relevance and section completeness to increase screening success.`,
  };
}

async function callAnthropicATS(prompt) {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return null;

  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': key,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1200,
      messages: [{ role: 'user', content: prompt }],
    }),
  });

  if (!res.ok) throw new Error(`Anthropic ${res.status}: ${await res.text()}`);
  const data = await res.json();
  const raw = (data.content?.[0]?.text || '').replace(/```json|```/g, '').trim();
  return JSON.parse(raw);
}

async function analyzeATS({ resumeText, jobDescription }) {
  const cleanResume = String(resumeText || '').trim();
  const cleanJD = String(jobDescription || '').trim();

  if (cleanResume.length < 80) {
    throw new Error('Resume content is too short. Paste at least a few meaningful lines.');
  }
  if (cleanJD.length < 40) {
    throw new Error('Job description is too short. Paste the role requirements.');
  }

  const heuristic = heuristicATSCheck(cleanResume, cleanJD);

  const prompt = `You are an ATS (Applicant Tracking System) optimization assistant.

Evaluate resume-to-job-description compatibility and return ONLY valid JSON in this exact structure:
{
  "score": <0-100 integer>,
  "matchedKeywords": ["..."],
  "missingKeywords": ["..."],
  "sectionFeedback": [
    {"section":"contact|summary|skills|experience|projects|education","status":"present|missing","recommendation":"..."}
  ],
  "suggestions": ["..."],
  "summary": "..."
}

Scoring guidance:
- 0-100 ATS compatibility estimate
- Prioritize keyword overlap, section completeness, and measurable impact statements.
- Keep keywords concise, lowercase, and unique.
- Give highly actionable suggestions.

Job Description:
${cleanJD}

Resume:
${cleanResume}`;

  try {
    const ai = await callAnthropicATS(prompt);
    if (ai && typeof ai.score === 'number') {
      return {
        score: Math.max(0, Math.min(100, Math.round(ai.score))),
        matchedKeywords: Array.isArray(ai.matchedKeywords) ? ai.matchedKeywords.slice(0, 25) : heuristic.matchedKeywords,
        missingKeywords: Array.isArray(ai.missingKeywords) ? ai.missingKeywords.slice(0, 25) : heuristic.missingKeywords,
        sectionFeedback: Array.isArray(ai.sectionFeedback) ? ai.sectionFeedback : heuristic.sectionFeedback,
        suggestions: Array.isArray(ai.suggestions) ? ai.suggestions.slice(0, 6) : heuristic.suggestions,
        summary: typeof ai.summary === 'string' ? ai.summary : heuristic.summary,
      };
    }
  } catch (e) {
    console.warn('[atsChecker] AI ATS analysis failed, using heuristic fallback:', e.message);
  }

  return heuristic;
}

module.exports = { analyzeATS };
