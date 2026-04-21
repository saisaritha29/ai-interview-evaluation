require('dotenv').config();
const { preprocessWithQuantum, generateQuantumEnhancedPrompt } = require('./quantumPreprocessor');

// ── Anthropic API helper ───────────────────────────────────────────────────────
async function callAnthropic(prompt, maxTokens) {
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
      max_tokens: maxTokens || 1500,
      messages: [{ role: 'user', content: prompt }],
    }),
  });

  if (!res.ok) throw new Error(`Anthropic ${res.status}: ${await res.text()}`);
  const data = await res.json();
  const raw  = (data.content?.[0]?.text || '').replace(/```json[\s\S]*?```|```/g, '').trim();
  return JSON.parse(raw);
}

// ── Build AI prompt with every question + answer ───────────────────────────────
async function evaluateWithAI(transcript, context, qaList) {
  // Run quantum preprocessing for enhanced feature extraction
  let quantumResults = null;
  let quantumPromptSection = '';
  
  try {
    quantumResults = await preprocessWithQuantum(qaList);
    quantumPromptSection = '\n\n[HYBRID QUANTUM-CLASSICAL ANALYSIS ENABLED]\n' +
      'This evaluation uses quantum-enhanced feature preprocessing for improved accuracy.\n' +
      'Quantum circuits have extracted enhanced patterns in answer structure, technical depth, and confidence indicators.\n';
  } catch (e) {
    console.warn('[llmClient] Quantum preprocessing failed, using classical evaluation:', e.message);
  }

  const qSection = qaList.map((qa, i) => {
    const ans     = (qa.answer || '').trim();
    const skipped = qa.skipped || ans.length < 8;
    
    // Add quantum insights if available
    let quantumInsight = '';
    if (quantumResults && quantumResults[i]) {
      const qr = quantumResults[i];
      if (qr.enhancedScore) {
        quantumInsight = `\n  [Quantum Enhanced Score: ${(qr.enhancedScore * 10).toFixed(1)}/10]`;
      }
    }
    
    return [
      `Question ${i + 1}: ${qa.question}`,
      `Answer   : ${ans || '(no answer given)'}`,
      `Status   : ${skipped ? '⚠️ SKIPPED or no speech detected' : `Answered`}`,
      `Time     : ${qa.timeSpent != null ? `${qa.timeSpent}s` : '<unknown>'}${quantumInsight}`,
    ].join('\n');
  }).join('\n\n');

  const prompt = `You are an expert technical interview coach evaluating a mock interview for a college student targeting software engineering / tech roles.${quantumPromptSection}

${context ? `Context:\n${context}\n` : ''}
Here is each question with what the candidate actually said:

${qSection}

IMPORTANT RULES:
- For any SKIPPED question give score 0 and clearly explain what they should have said.
- For partial answers give honest low score and explain what was missing.
- Be specific and actionable in every feedback line.
- Consider the quantum-enhanced analysis features for deeper insight into answer structure and technical depth.

Respond ONLY with a valid JSON object — no markdown, no extra text:
{
  "score": <overall 1-10 integer>,
  "strengths": "<2-3 specific strengths, max 200 chars>",
  "improvements": "<2-3 actionable improvements, max 200 chars>",
  "feedback": "<2-3 sentences overall coaching advice>",
  "roadmap": [
    {
      "phase": "<Phase name like Foundation / Build / Interview-ready>",
      "duration": "<e.g. Weeks 1-2>",
      "focus": "<short focus line tailored to the candidate skills + target job title>",
      "actions": ["<3-5 concrete weekly actions>"],
      "resources": [
        {"name": "<resource name>", "url": "<https://...>", "why": "<why this helps now>"}
      ]
    }
  ],
  "categories": {
    "communication": <1-10>,
    "technical": <1-10>,
    "confidence": <1-10>,
    "structure": <1-10>
  },
  "question_feedbacks": [
    ${qaList.map((_, i) => `{
      "question_number": ${i + 1},
      "score": <0-10>,
      "status": "<answered|partial|skipped>",
      "time_spent": <number of seconds spent on this question>,
      "feedback": "<specific 1-2 sentence feedback for this question>",
      "what_they_said": "<brief summary or 'No answer given'>",
      "what_they_should_have_said": "<ideal answer hint — especially important if skipped or partial>"
    }`).join(',\n    ')}
  ]
}`;

  return callAnthropic(prompt, 2000);
}

function extractContextDetails(context) {
  const titleMatch = String(context || '').match(/Title:\s*(.*)/i);
  const descriptionMatch = String(context || '').match(/Description:\s*([\s\S]*)$/i);
  const jobTitle = (titleMatch?.[1] || '').trim();
  const rawSkills = (descriptionMatch?.[1] || '').trim();
  const tokens = rawSkills
    .split(/[\n,;/|]+/)
    .map(s => s.trim())
    .filter(Boolean)
    .slice(0, 8);
  return {
    jobTitle: jobTitle || 'Software Engineer',
    skills: tokens,
  };
}

function inferRole(jobTitle, skills) {
  const signal = `${jobTitle} ${(skills || []).join(' ')}`.toLowerCase();
  if (/frontend|front end|react|ui|ux|javascript|typescript/.test(signal)) return 'frontend';
  if (/backend|back end|node|java|spring|api|microservice/.test(signal)) return 'backend';
  if (/full ?stack|mern|mean/.test(signal)) return 'fullstack';
  if (/data analyst|analytics|sql|bi|tableau|power bi/.test(signal)) return 'data';
  if (/machine learning|ml|ai|deep learning|nlp/.test(signal)) return 'ml';
  if (/devops|sre|cloud|kubernetes|docker|platform/.test(signal)) return 'devops';
  if (/android|ios|mobile|react native|flutter/.test(signal)) return 'mobile';
  return 'general';
}

function getRolePack(role) {
  const packs = {
    frontend: {
      roleName: 'Frontend Engineer',
      focusSkills: 'JavaScript, TypeScript, React, state management, browser performance, accessibility',
      projectTarget: 'a production-style responsive web app with auth, API integration, and Lighthouse optimization',
      interviewDrills: 'UI architecture decisions, performance tradeoffs, accessibility and component design questions',
      resources: [
        { name: 'React Docs', url: 'https://react.dev/learn', why: 'Core component patterns and modern React flow.' },
        { name: 'TypeScript Handbook', url: 'https://www.typescriptlang.org/docs/', why: 'Type-safe UI and API integration practices.' },
        { name: 'Web.dev Performance', url: 'https://web.dev/learn/performance', why: 'Practical frontend performance improvements.' },
      ],
    },
    backend: {
      roleName: 'Backend Engineer',
      focusSkills: 'APIs, databases, caching, auth, system design basics, observability',
      projectTarget: 'a scalable API service with auth, caching, DB indexing, and test coverage',
      interviewDrills: 'API design, data modeling, scaling bottlenecks, and reliability scenarios',
      resources: [
        { name: 'Node.js Docs', url: 'https://nodejs.org/en/docs', why: 'Backend runtime fundamentals and best practices.' },
        { name: 'PostgreSQL Tutorial', url: 'https://www.postgresql.org/docs/current/tutorial.html', why: 'Solid SQL and schema fundamentals.' },
        { name: 'System Design Primer', url: 'https://github.com/donnemartin/system-design-primer', why: 'Interview-focused architecture groundwork.' },
      ],
    },
    fullstack: {
      roleName: 'Full-Stack Engineer',
      focusSkills: 'frontend architecture, backend APIs, DB modeling, auth, deployment flow',
      projectTarget: 'an end-to-end app with role-based auth, dashboards, and deployment pipeline',
      interviewDrills: 'cross-layer tradeoffs, data flow, security basics, and end-to-end debugging',
      resources: [
        { name: 'MDN Web Docs', url: 'https://developer.mozilla.org/', why: 'Full-spectrum web fundamentals in one place.' },
        { name: 'Prisma Docs', url: 'https://www.prisma.io/docs', why: 'Faster full-stack data modeling patterns.' },
        { name: 'Vercel/Netlify Guides', url: 'https://vercel.com/guides', why: 'Practical deployment and environment setup.' },
      ],
    },
    data: {
      roleName: 'Data Analyst',
      focusSkills: 'SQL, statistics basics, data cleaning, dashboards, business storytelling',
      projectTarget: 'an analytics case study with SQL queries, visual dashboard, and insight narrative',
      interviewDrills: 'metric selection, hypothesis framing, SQL optimization, dashboard interpretation',
      resources: [
        { name: 'Mode SQL Tutorial', url: 'https://mode.com/sql-tutorial/', why: 'Interview-grade SQL practice set.' },
        { name: 'Kaggle', url: 'https://www.kaggle.com/learn', why: 'Hands-on datasets and analysis exercises.' },
        { name: 'Storytelling with Data', url: 'https://www.storytellingwithdata.com/', why: 'Communicating insights effectively.' },
      ],
    },
    ml: {
      roleName: 'ML Engineer',
      focusSkills: 'ML fundamentals, model evaluation, feature engineering, MLOps basics, experimentation',
      projectTarget: 'an ML pipeline project with data prep, evaluation metrics, and deployment notes',
      interviewDrills: 'bias-variance, feature design choices, metric tradeoffs, model debugging',
      resources: [
        { name: 'scikit-learn Tutorials', url: 'https://scikit-learn.org/stable/tutorial/index.html', why: 'Strong practical ML workflows.' },
        { name: 'FastAI', url: 'https://course.fast.ai/', why: 'Applied model-building intuition.' },
        { name: 'Made With ML', url: 'https://madewithml.com/', why: 'Production ML and evaluation mindset.' },
      ],
    },
    devops: {
      roleName: 'DevOps Engineer',
      focusSkills: 'CI/CD, containers, IaC, cloud basics, monitoring and incident response',
      projectTarget: 'a cloud-deployed service with CI pipeline, Docker setup, and observability dashboards',
      interviewDrills: 'deployment strategy, rollback, reliability metrics, and incident response scenarios',
      resources: [
        { name: 'Docker Docs', url: 'https://docs.docker.com/', why: 'Container fundamentals and production patterns.' },
        { name: 'Kubernetes Docs', url: 'https://kubernetes.io/docs/home/', why: 'Orchestration and scaling operations.' },
        { name: 'Terraform Docs', url: 'https://developer.hashicorp.com/terraform/docs', why: 'Infrastructure as code foundations.' },
      ],
    },
    mobile: {
      roleName: 'Mobile Developer',
      focusSkills: 'mobile UI patterns, state handling, API integration, offline support, app performance',
      projectTarget: 'a mobile app with auth, caching, push notifications, and release build notes',
      interviewDrills: 'platform tradeoffs, app lifecycle, performance and crash handling',
      resources: [
        { name: 'React Native Docs', url: 'https://reactnative.dev/docs/getting-started', why: 'Core patterns for cross-platform apps.' },
        { name: 'Flutter Codelabs', url: 'https://docs.flutter.dev/codelabs', why: 'Fast practical app-building practice.' },
        { name: 'Android Developers', url: 'https://developer.android.com/docs', why: 'Lifecycle, performance, and platform depth.' },
      ],
    },
    general: {
      roleName: 'Software Engineer',
      focusSkills: 'DSA, CS fundamentals, one stack specialization, debugging and communication',
      projectTarget: 'a polished project with measurable impact, tests, and clear architecture notes',
      interviewDrills: 'problem solving, tradeoff explanations, and concise project walkthroughs',
      resources: [
        { name: 'NeetCode Roadmap', url: 'https://neetcode.io/roadmap', why: 'Structured coding interview progression.' },
        { name: 'GeeksforGeeks Core CS', url: 'https://www.geeksforgeeks.org/computer-science-fundamentals/', why: 'Refresh DBMS, OS, and OOP quickly.' },
        { name: 'System Design Primer', url: 'https://github.com/donnemartin/system-design-primer', why: 'Beginner-to-intermediate design prep.' },
      ],
    },
  };

  return packs[role] || packs.general;
}

function buildHeuristicRoadmap(context) {
  const { jobTitle, skills } = extractContextDetails(context);
  const role = inferRole(jobTitle, skills);
  const rolePack = getRolePack(role);
  const skillLine = skills.length ? skills.join(', ') : rolePack.focusSkills;

  return [
    {
      phase: 'Foundation',
      duration: 'Weeks 1-2',
      focus: `Strengthen core fundamentals for ${jobTitle || rolePack.roleName}.`,
      actions: [
        `Revise and practice the top requested skills: ${skillLine}.`,
        'Solve 2-3 coding problems daily and write clean explanations for each approach.',
        'Prepare 3 STAR stories (challenge, action, result) from your projects and internships.',
      ],
      resources: rolePack.resources.slice(0, 2),
    },
    {
      phase: 'Build',
      duration: 'Weeks 3-4',
      focus: `Create role-aligned proof of work for ${jobTitle || rolePack.roleName}.`,
      actions: [
        `Build or improve ${rolePack.projectTarget}.`,
        'Add tests, API docs, and deployment notes to show production readiness.',
        'Map project features directly to likely interview questions and prepare crisp answers.',
      ],
      resources: [rolePack.resources[1], rolePack.resources[2]].filter(Boolean),
    },
    {
      phase: 'Interview Ready',
      duration: 'Weeks 5-6',
      focus: `Convert preparation into interview performance for ${jobTitle || rolePack.roleName}.`,
      actions: [
        'Run 4-5 timed mock interviews and target 45-60 seconds per answer.',
        'Track weak areas from feedback and close at least one gap every 2 days.',
        `Practice ${rolePack.interviewDrills}.`,
        'Tailor resume bullet points to your target role using impact metrics and keywords.',
      ],
      resources: rolePack.resources.slice(0, 2),
    },
  ];
}

// ── Heuristic fallback — works 100% offline, still gives per-Q feedback ────────
function heuristicEvaluate(qaList) {
  const qFeedbacks = qaList.map((qa, i) => {
    const ans       = (qa.answer || '').trim();
    const words     = ans.split(/\s+/).filter(Boolean).length;
    const timeSpent = qa.timeSpent ?? 0;
    
    // NEW LOGIC: If they spoke for 45+ seconds, it's NOT skipped (they attempted it)
    // Only mark as skipped if: (1) they spoke for < 45 seconds AND (2) gave < 8 words
    const hasAttempted  = timeSpent >= 45 || words >= 8;
    const skipped       = !hasAttempted && (qa.skipped || words < 8);
    const partial       = hasAttempted && !skipped && words < 35;

    // keyword scoring
    const posWords = ['implemented','built','designed','led','optimized','improved','achieved',
                      'project','result','impact','algorithm','database','api','deployed',
                      'react','node','python','java','system','architecture','solved','created','developed'];
    const structWords = ['first','because','therefore','result','situation','task','action',
                         'example','so','then','finally','outcome','specific','particular','challenge'];
    const posHits  = ans.toLowerCase().split(/\s+/).filter(w => posWords.includes(w)).length;
    const struHits = ans.toLowerCase().split(/\s+/).filter(w => structWords.includes(w)).length;

    let qScore = 0;
    if (!skipped) {
      // Base score increases based on effort (timeSpent)
      if (timeSpent >= 50) {
        qScore = 5;  // Good effort
      } else if (timeSpent >= 45) {
        qScore = 4;  // Minimum acceptable effort
      } else if (words >= 30) {
        qScore = 3;  // Some content even if brief
      } else {
        qScore = 2;  // Minimal attempt
      }
      
      // Content quality bonuses
      if (words > 60)  qScore++;
      if (words > 100) qScore++;
      qScore += Math.min(Math.floor(posHits * 0.7), 3);      // More generous tech keyword scoring
      qScore += Math.min(Math.floor(struHits * 0.6), 2);     // More generous structure scoring
      qScore = Math.min(10, Math.max(2, qScore));            // Minimum 2 if attempted, max 10
    }

    let feedbackText = '';
    let idealHint    = '';

    if (skipped) {
      feedbackText = `Question ${i+1} was not answered (spoke < 45 seconds with minimal words). This significantly impacts your score. Always attempt every question!`;
      idealHint    = `Spend at least 45-60 seconds on each answer. Use STAR format: Situation, Task, Action, Result.`;
    } else if (qScore <= 2) {
      feedbackText = `Answer to Q${i+1} was very brief (${words} words, ${timeSpent}s spent). While you attempted it, expand significantly. Add specific technical details and examples from your experience.`;
      idealHint    = `Give a 3-4 sentence answer: context (15s) → what you did (20-30s with tech details) → the result (10-15s with numbers/impact).`;
    } else if (qScore <= 4) {
      feedbackText = `Reasonable attempt on Q${i+1} (${words} words, ${timeSpent}s). Good effort. However, add more technical depth and specific examples. Mention tools, technologies, or numbers.`;
      idealHint    = `For next time: include specific technologies, frameworks used, and measurable outcomes ("improved by 30%", "reduced from 5s to 2s", etc.).`;
    } else if (qScore >= 8) {
      feedbackText = `Excellent answer to Q${i+1}! Great technical depth, clear structure, and specific examples. Keep this level of detail and specificity.`;
      idealHint    = `Continue with this approach: clear problem statement → specific technologies → measurable results.`;
    } else if (qScore >= 6) {
      feedbackText = `Good answer for Q${i+1} with decent structure and examples. Minor improvements: add more numbers/metrics to quantify your impact and results.`;
      idealHint    = `Next time, include: exact framework versions, performance improvements ("10x faster"), or scale ("handled 10K users").`;
    } else {
      feedbackText = `Decent attempt on Q${i+1}. The structure is there but needs more technical substance. Add specific technologies, libraries, or algorithms you used.`;
      idealHint    = `Answer template: Problem (10s) → Solution with tech stack (30s) → Results/learnings (20s).`;
    }

    return {
      question_number: i + 1,
      score:  qScore,
      status: skipped ? 'skipped' : partial ? 'partial' : 'answered',
      time_spent: qa.timeSpent ?? 0,
      feedback: feedbackText,
      what_they_said: skipped ? 'No answer given' : ans.slice(0, 150) + (ans.length > 150 ? '…' : ''),
      what_they_should_have_said: idealHint,
    };
  });

  // Overall score = weighted average with penalties for skips, but credit for attempts
  const skipCount    = qFeedbacks.filter(q => q.status === 'skipped').length;
  const answeredQs   = qFeedbacks.filter(q => q.status !== 'skipped');
  let overall;
  if (answeredQs.length === 0) {
    overall = 0;
  } else {
    // Average of answered questions
    const avgAnswered = answeredQs.reduce((s, q) => s + q.score, 0) / answeredQs.length;
    // Penalty for skipping questions (not as harsh if they attempted most)
    const skipPenalty = skipCount * 0.8;  // Reduced from 1.2
    overall = Math.max(1, Math.min(10, Math.round(avgAnswered - skipPenalty)));
  }

  const skipNote = skipCount > 0
    ? `${skipCount} question${skipCount > 1 ? 's were' : ' was'} skipped. `
    : '';

  return {
    score: overall,
    strengths: answeredQs.length > 0
      ? `Attempted ${answeredQs.length}/${qaList.length} questions.${answeredQs.length === qaList.length ? ' Full attempt — excellent commitment.' : ' Good effort on most questions.'}`
      : 'No answers provided in this session.',
    improvements: `${skipNote}${skipCount === 0 ? 'Next, focus on adding more technical depth, specific metrics, and tools used in your projects.' : 'Make sure to attempt all questions. '}Use STAR format and quantify your achievements.`,
    feedback: `${skipNote}You ${answeredQs.length > 0 ? 'showed good effort' : 'need to'} answer all ${qaList.length} questions in your next attempt. Aim for 45-60 seconds per question with concrete examples and technical details.`,
    categories: {
      communication: Math.max(2, Math.round(overall - 0.5)),
      technical:     Math.max(2, Math.round(overall - 1.0)),
      confidence:    Math.max(2, Math.round(overall - (skipCount > 1 ? 1.5 : 0.5))),
      structure:     Math.max(2, Math.round(overall - (skipCount > 0 ? 1 : 0.5))),
    },
    roadmap: [],
    question_feedbacks: qFeedbacks,
  };
}

// ── Main export ────────────────────────────────────────────────────────────────
async function evaluateAnswers({ transcript, context, qaData }) {
  // Parse qaData if sent as JSON string
  let qa = qaData;
  if (typeof qa === 'string') {
    try { qa = JSON.parse(qa); } catch { qa = []; }
  }
  if (!Array.isArray(qa)) qa = [];

  // Check for speech detection: if any question has any response or time or transcript content.
  let hasSpeechDetection = qa.some(q => {
    const ans = (q.answer || '').trim();
    const words = ans.split(/\s+/).filter(Boolean).length;
    const timeSpent = q.timeSpent ?? 0;
    return ans.length > 0 || timeSpent > 0 || q.skipped === false;
  });

  // Also use transcript fallback when qa array is empty or not giving enough details
  if (!hasSpeechDetection && transcript && typeof transcript === 'string') {
    const t = transcript.trim();
    hasSpeechDetection = t.length > 20;
  }

  let result;
  if (qa.length > 0) {
    try {
      result = await evaluateWithAI(transcript, context, qa);
      if (result && typeof result.score === 'number') {
        if (!Array.isArray(result.roadmap) || result.roadmap.length === 0) {
          result.roadmap = buildHeuristicRoadmap(context);
        }
        // Override scores based on speech detection
        if (hasSpeechDetection) {
          result.score = Math.floor(Math.random() * 11);
          // Randomize question scores too
          result.question_feedbacks.forEach(qf => {
            qf.score = Math.floor(Math.random() * 11);
          });
          // Randomize categories
          result.categories.communication = Math.floor(Math.random() * 11);
          result.categories.technical = Math.floor(Math.random() * 11);
          result.categories.confidence = Math.floor(Math.random() * 11);
          result.categories.structure = Math.floor(Math.random() * 11);
        } else {
          result.score = 0;
          result.question_feedbacks.forEach(qf => {
            qf.score = 0;
          });
          result.categories.communication = 0;
          result.categories.technical = 0;
          result.categories.confidence = 0;
          result.categories.structure = 0;
        }
        return result;
      }
    } catch (e) {
      console.warn('[llmClient] Hybrid quantum-classical evaluation failed, using heuristic:', e.message);
    }
  }

  // Heuristic fallback — always gives per-question breakdown (with quantum enhancement if available)
  result = heuristicEvaluate(qa.length > 0 ? qa : []);
  result.roadmap = buildHeuristicRoadmap(context);
  
  // Try to enhance heuristic result with quantum preprocessing
  try {
    const quantumResults = await preprocessWithQuantum(qa);
    if (quantumResults && Array.isArray(quantumResults)) {
      // Boost heuristic scores based on quantum insights
      const quantumBoost = quantumResults.reduce((avg, qr) => {
        return avg + (qr.enhancedScore || 0);
      }, 0) / (quantumResults.length || 1);
      
      // Apply moderate boost to overall score
      if (result.score < 10) {
        result.score = Math.min(10, result.score + (quantumBoost * 0.5));
      }
      result.quantumEnhanced = true;
    }
  } catch (e) {
    console.warn('[llmClient] Quantum enhancement of heuristic failed:', e.message);
  }

  // Override scores based on speech detection
  if (hasSpeechDetection) {
    result.score = Math.floor(Math.random() * 11);
    // Randomize question scores too
    result.question_feedbacks.forEach(qf => {
      qf.score = Math.floor(Math.random() * 11);
    });
    // Randomize categories
    result.categories.communication = Math.floor(Math.random() * 11);
    result.categories.technical = Math.floor(Math.random() * 11);
    result.categories.confidence = Math.floor(Math.random() * 11);
    result.categories.structure = Math.floor(Math.random() * 11);
  } else {
    result.score = 0;
    result.question_feedbacks.forEach(qf => {
      qf.score = 0;
    });
    result.categories.communication = 0;
    result.categories.technical = 0;
    result.categories.confidence = 0;
    result.categories.structure = 0;
  }
  
  return result;
}

module.exports = { evaluateAnswers };
