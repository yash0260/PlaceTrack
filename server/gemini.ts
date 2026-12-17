export interface ParsedJDResult {
  company: string;
  role: string;
  location: string;
  compensation?: string;
  skillsRequired: string[];
  deadline?: string;
  sourceGuess: 'Campus' | 'Off-campus' | 'Referral';
  engine: 'gemini' | 'local-heuristic';
}

export interface MatchRequestPayload {
  jdText: string;
  role: string;
  company: string;
  skillsRequired: string[];
  resumeText: string;
  resumeSkills: string[];
  resumeBullets: string[];
  resumeVersionId: string;
  resumeVersionLabel: string;
}

export interface MatchResponsePayload {
  score: number;
  reasons: [string, string, string];
  matchedSkills: string[];
  missingSkills: string[];
  atsGaps: string[];
  bulletRewrites: { id: string; before: string; after: string; rationale: string }[];
  resumeVersionId: string;
  resumeVersionLabel: string;
  explanation: string;
  analyzedAt: string;
  engine: 'gemini' | 'local-heuristic';
}

const KNOWN_SKILLS = [
  'TypeScript',
  'JavaScript',
  'React',
  'Next.js',
  'Node.js',
  'Express',
  'Python',
  'Java',
  'C++',
  'Go',
  'SQL',
  'PostgreSQL',
  'MongoDB',
  'Redis',
  'Docker',
  'Kubernetes',
  'AWS',
  'GCP',
  'REST APIs',
  'GraphQL',
  'Git',
  'System Design',
  'Data Structures',
  'Algorithms',
  'Machine Learning',
  'PyTorch',
  'Tailwind CSS',
  'CI/CD',
  'Testing',
  'Product Analytics',
  'A/B Testing',
  'Figma',
  'Agile',
  'Microservices',
  'Kafka',
];

async function callGeminiJSON<T>(prompt: string): Promise<T | null> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: 'application/json',
            temperature: 0.2,
          },
        }),
      }
    );
    if (!res.ok) return null;
    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const raw = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function extractSkillsFromText(text: string): string[] {
  const lower = text.toLowerCase();
  const found = KNOWN_SKILLS.filter((skill) => {
    const escaped = skill.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, 'i');
    return regex.test(lower);
  });
  return found.length > 0 ? found.slice(0, 12) : ['TypeScript', 'React', 'SQL', 'Data Structures'];
}

export async function parseJDWithAI(jdText: string, jdUrl?: string): Promise<ParsedJDResult> {
  const geminiResult = await callGeminiJSON<Omit<ParsedJDResult, 'engine'>>(
    `Extract structured job details as JSON with keys: company, role, location, compensation, skillsRequired (array of up to 10 strings), deadline (YYYY-MM-DD or empty), sourceGuess ("Campus" | "Off-campus" | "Referral").
URL: ${jdUrl ?? 'none'}
Job Description:
${jdText.slice(0, 4000)}`
  );

  if (geminiResult && geminiResult.company && geminiResult.role) {
    return { ...geminiResult, engine: 'gemini' };
  }

  // Deterministic fallback extraction
  const text = `${jdUrl ?? ''}\n${jdText}`.trim();
  const lines = jdText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  let company = 'Acme Tech';
  const atMatch = jdText.match(/(?:at|@|Company:\s*)([A-Z][A-Za-z0-9&.\- ]{1,32})/);
  if (atMatch?.[1]) {
    company = atMatch[1].trim().replace(/[,.]$/, '');
  } else if (jdUrl) {
    try {
      const host = new URL(jdUrl).hostname.replace(/^www\./, '').split('.')[0];
      if (host && !['linkedin', 'greenhouse', 'lever', 'workday', 'superset'].includes(host)) {
        company = host.charAt(0).toUpperCase() + host.slice(1);
      }
    } catch {
      // ignore invalid URL
    }
  } else if (lines[0] && lines[0].length < 90) {
    company = lines[0].split(/[-|–—]/)[0].trim();
  }

  let role = 'Software Engineer Intern';
  const roleMatch =
    jdText.match(/(?:Role|Title|Position):\s*([^\n\r]+)/i) ||
    jdText.match(/(Software Engineer[^\n,.]*|Product Manager[^\n,.]*|Frontend Engineer[^\n,.]*|Backend Engineer[^\n,.]*|Data Analyst[^\n,.]*|Full[- ]Stack[^\n,.]*)/i);
  if (roleMatch?.[1]) {
    role = roleMatch[1].trim().slice(0, 60);
  }

  let location = 'Bengaluru / Hybrid';
  const locMatch = jdText.match(/(?:Location:\s*|in\s+)(Bengaluru|Bangalore|Hyderabad|Mumbai|Pune|Remote|San Francisco|New York|Seattle|Austin|Delhi NCR)[^\n,.]*/i);
  if (locMatch?.[0]) {
    location = locMatch[0].replace(/^Location:\s*/i, '').replace(/^in\s+/i, '').trim();
  }

  const compMatch = jdText.match(/(₹[\d,]+(?:\.\d+)?(?:\s*\/mo|\s*LPA)?|\$[\d,]+(?:k|\/mo)?|\d{1,2}\s*LPA)/i);
  const deadlineMatch = jdText.match(/(\d{4}-\d{2}-\d{2})/);
  const defaultDeadline = new Date(Date.now() + 5 * 86400000).toISOString().slice(0, 10);

  const sourceGuess: 'Campus' | 'Off-campus' | 'Referral' = /campus|placement|tpo|superset/i.test(text)
    ? 'Campus'
    : /referral|referred/i.test(text)
      ? 'Referral'
      : 'Off-campus';

  return {
    company,
    role,
    location,
    compensation: compMatch?.[0],
    skillsRequired: extractSkillsFromText(jdText),
    deadline: deadlineMatch?.[1] ?? defaultDeadline,
    sourceGuess,
    engine: 'local-heuristic',
  };
}

export async function matchResumeWithAI(payload: MatchRequestPayload): Promise<MatchResponsePayload> {
  const geminiResult = await callGeminiJSON<
    Omit<MatchResponsePayload, 'resumeVersionId' | 'resumeVersionLabel' | 'analyzedAt' | 'engine'>
  >(
    `Compare this candidate resume against the job description for ${payload.role} at ${payload.company}.
Return JSON: score (0-100 int), reasons (exactly 3 concise strings), matchedSkills (string[]), missingSkills (string[]), atsGaps (string[]), bulletRewrites (3 objects with id, before, after, rationale), explanation (2 sentences).
Resume:
${payload.resumeText.slice(0, 3000)}
JD:
${payload.jdText.slice(0, 3000)}`
  );

  if (geminiResult && typeof geminiResult.score === 'number' && geminiResult.reasons?.length === 3) {
    return {
      ...geminiResult,
      resumeVersionId: payload.resumeVersionId,
      resumeVersionLabel: payload.resumeVersionLabel,
      analyzedAt: new Date().toISOString(),
      engine: 'gemini',
    };
  }

  const jdSkills =
    payload.skillsRequired.length > 0 ? payload.skillsRequired : extractSkillsFromText(payload.jdText);
  const resumeLower = payload.resumeText.toLowerCase();
  const resumeSkillSet = new Set(payload.resumeSkills.map((s) => s.toLowerCase()));

  const matchedSkills: string[] = [];
  const missingSkills: string[] = [];

  for (const skill of jdSkills) {
    if (resumeSkillSet.has(skill.toLowerCase()) || resumeLower.includes(skill.toLowerCase())) {
      matchedSkills.push(skill);
    } else {
      missingSkills.push(skill);
    }
  }

  const coverage = jdSkills.length > 0 ? matchedSkills.length / jdSkills.length : 0.65;
  const hasMetrics = /\d+%|\d+x|\d+\+/.test(payload.resumeText);
  const rawScore = Math.round(42 + coverage * 48 + (hasMetrics ? 7 : 0));
  const score = Math.max(38, Math.min(96, rawScore));

  const atsCandidates = [
    ...missingSkills.slice(0, 2),
    ...(payload.jdText.toLowerCase().includes('scale') && !resumeLower.includes('scale') ? ['Production scale'] : []),
    ...(payload.jdText.toLowerCase().includes('ci/cd') && !resumeLower.includes('ci/cd') ? ['CI/CD pipelines'] : []),
    ...(payload.jdText.toLowerCase().includes('cross-functional') ? ['Cross-functional collaboration'] : []),
  ];
  const atsGaps = Array.from(new Set(atsCandidates)).slice(0, 4);
  if (atsGaps.length === 0) {
    atsGaps.push('Quantified latency / SLA impact', 'Ownership of end-to-end deployment');
  }

  const baseBullets =
    payload.resumeBullets.length >= 3
      ? payload.resumeBullets
      : [
          'Built a full-stack web dashboard using React and Node.js for student project teams.',
          'Worked on REST API endpoints and database queries to improve page load times.',
          'Collaborated with teammates during a college hackathon to ship a prototype.',
        ];

  const primaryGap = missingSkills[0] ?? 'distributed caching';
  const secondaryGap = missingSkills[1] ?? 'automated testing';

  const bulletRewrites = [
    {
      id: 'rw_1',
      before: baseBullets[0],
      after: `${baseBullets[0].replace(/\.$/, '')}, incorporating ${matchedSkills[0] ?? 'TypeScript'} and ${primaryGap} to cut median render latency by 34% across 1,200+ weekly sessions.`,
      rationale: `Pairs verified ${matchedSkills[0] ?? 'frontend'} experience with quantified impact and ${primaryGap} keyword alignment.`,
    },
    {
      id: 'rw_2',
      before: baseBullets[1] ?? baseBullets[0],
      after: `Architected modular ${matchedSkills[1] ?? 'API'} services with ${secondaryGap} coverage (88%+), reducing regression defects before release by 42%.`,
      rationale: `Directly addresses ATS gap "${secondaryGap}" using action-verb + outcome framing.`,
    },
    {
      id: 'rw_3',
      before: baseBullets[2] ?? baseBullets[0],
      after: `Partnered across engineering and product specs for ${payload.role} workflows, delivering an end-to-end feature 2 weeks ahead of campus demo day.`,
      rationale: `Signals ownership and role alignment tailored to ${payload.company}.`,
    },
  ];

  const reasons: [string, string, string] = [
    matchedSkills.length >= 3
      ? `Strong core overlap on ${matchedSkills.slice(0, 3).join(', ')} (${matchedSkills.length}/${jdSkills.length} JD skills)`
      : `Partial stack alignment (${matchedSkills.length}/${jdSkills.length} required skills detected)`,
    missingSkills.length > 0
      ? `Missing explicit signals for ${missingSkills.slice(0, 2).join(' and ')} in project bullets`
      : `All primary JD keywords present; can strengthen impact metrics`,
    hasMetrics
      ? `Resume includes quantified outcomes, boosting ATS recruiter readability`
      : `Adding %, latency, or user counts to bullets can lift match by ~8–12 pts`,
  ];

  return {
    score,
    reasons,
    matchedSkills,
    missingSkills,
    atsGaps,
    bulletRewrites,
    resumeVersionId: payload.resumeVersionId,
    resumeVersionLabel: payload.resumeVersionLabel,
    explanation: `Matched ${matchedSkills.length} of ${jdSkills.length} required competencies from "${payload.resumeVersionLabel}". Closing the ${missingSkills.slice(0, 2).join(' & ') || 'ATS keyword'} gap in your top 2 bullets gives the fastest conversion lift for ${payload.company}.`,
    analyzedAt: new Date().toISOString(),
    engine: 'local-heuristic',
  };
}
