import type {
  ApplicationSource,
  InterviewPrep,
  MatchAnalysis,
  PrepQuestion,
  PrepResource,
  PrepTopic,
  ResumeVersion,
} from '@/types';
import { uid } from './utils';

export interface ParsedJD {
  company: string;
  role: string;
  location: string;
  compensation?: string;
  skillsRequired: string[];
  deadline?: string;
  sourceGuess: ApplicationSource;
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

export function extractSkills(text: string): string[] {
  const lower = text.toLowerCase();
  const found = KNOWN_SKILLS.filter((skill) => {
    const escaped = skill.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, 'i');
    return regex.test(lower);
  });
  return found.length > 0 ? found.slice(0, 10) : ['TypeScript', 'React', 'SQL', 'Data Structures'];
}

export async function parseJobDescription(jdText: string, jdUrl?: string): Promise<ParsedJD> {
  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 6000);
    const res = await fetch('/api/ai/parse-jd', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ jdText, jdUrl }),
      signal: controller.signal,
    });
    window.clearTimeout(timer);
    if (res.ok) {
      return (await res.json()) as ParsedJD;
    }
  } catch {
    // Graceful local fallback when backend is offline or static
  }

  return parseJDLocal(jdText, jdUrl);
}

export function parseJDLocal(jdText: string, jdUrl?: string): ParsedJD {
  const combined = `${jdUrl ?? ''}\n${jdText}`.trim();
  const lines = jdText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  let company = 'Razorpay';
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
    jdText.match(
      /(Software Engineer[^\n,.]*|Product Manager[^\n,.]*|APM[^\n,.]*|Frontend Engineer[^\n,.]*|Backend Engineer[^\n,.]*|Data Analyst[^\n,.]*|Full[- ]Stack[^\n,.]*)/i
    );
  if (roleMatch?.[1]) {
    role = roleMatch[1].trim().slice(0, 60);
  }

  let location = 'Bengaluru (Hybrid)';
  const locMatch = jdText.match(
    /(?:Location:\s*|in\s+)(Bengaluru|Bangalore|Hyderabad|Mumbai|Pune|Remote|San Francisco|New York|Seattle|Austin|Delhi NCR)[^\n,.]*/i
  );
  if (locMatch?.[0]) {
    location = locMatch[0].replace(/^Location:\s*/i, '').replace(/^in\s+/i, '').trim();
  }

  const compMatch = jdText.match(/(₹[\d,]+(?:\.\d+)?(?:\s*\/mo|\s*LPA)?|\$[\d,]+(?:k|\/mo)?|\d{1,2}\s*LPA)/i);
  const deadlineMatch = jdText.match(/(\d{4}-\d{2}-\d{2})/);
  const defaultDeadline = new Date(Date.now() + 5 * 86400000).toISOString().slice(0, 10);

  const sourceGuess: ApplicationSource = /campus|placement|tpo|superset/i.test(combined)
    ? 'Campus'
    : /referral|referred/i.test(combined)
      ? 'Referral'
      : 'Off-campus';

  return {
    company,
    role,
    location,
    compensation: compMatch?.[0],
    skillsRequired: extractSkills(jdText || `${role} ${company}`),
    deadline: deadlineMatch?.[1] ?? defaultDeadline,
    sourceGuess,
    engine: 'local-heuristic',
  };
}

export async function analyzeResumeMatch(params: {
  jdText: string;
  role: string;
  company: string;
  skillsRequired: string[];
  resume: ResumeVersion;
}): Promise<MatchAnalysis> {
  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 6000);
    const res = await fetch('/api/ai/match', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jdText: params.jdText,
        role: params.role,
        company: params.company,
        skillsRequired: params.skillsRequired,
        resumeText: params.resume.content,
        resumeSkills: params.resume.skills,
        resumeBullets: params.resume.bullets,
        resumeVersionId: params.resume.id,
        resumeVersionLabel: params.resume.label,
      }),
      signal: controller.signal,
    });
    window.clearTimeout(timer);
    if (res.ok) {
      return (await res.json()) as MatchAnalysis;
    }
  } catch {
    // Graceful local fallback
  }

  return analyzeResumeMatchLocal(params);
}

export function analyzeResumeMatchLocal(params: {
  jdText: string;
  role: string;
  company: string;
  skillsRequired: string[];
  resume: ResumeVersion;
}): MatchAnalysis {
  const jdSkills =
    params.skillsRequired.length > 0 ? params.skillsRequired : extractSkills(params.jdText);
  const resumeLower = params.resume.content.toLowerCase();
  const resumeSkillSet = new Set(params.resume.skills.map((s) => s.toLowerCase()));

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
  const hasMetrics = /\d+%|\d+x|\d+\+/.test(params.resume.content);
  const roleAlignment =
    params.role.toLowerCase().includes('product') === params.resume.targetRole.toLowerCase().includes('product')
      ? 5
      : 0;

  const score = Math.max(38, Math.min(96, Math.round(40 + coverage * 46 + (hasMetrics ? 6 : 0) + roleAlignment)));

  const atsCandidates = [
    ...missingSkills.slice(0, 2),
    ...(params.jdText.toLowerCase().includes('ci/cd') && !resumeLower.includes('ci/cd') ? ['CI/CD pipelines'] : []),
    ...(params.jdText.toLowerCase().includes('observability') ? ['Telemetry & monitoring'] : []),
    ...(params.jdText.toLowerCase().includes('a/b') ? ['Experimentation & A/B metrics'] : []),
  ];
  const atsGaps = Array.from(new Set(atsCandidates)).slice(0, 4);
  if (atsGaps.length === 0) {
    atsGaps.push('Production SLA metrics', 'Cross-team ownership phrasing');
  }

  const baseBullets =
    params.resume.bullets.length >= 3
      ? params.resume.bullets
      : [
          'Built a full-stack campus placement portal using React, TypeScript, and Node.js.',
          'Implemented REST API endpoints and PostgreSQL queries for application tracking.',
          'Collaborated with 4 teammates to ship a hackathon prototype in 36 hours.',
        ];

  const primaryGap = missingSkills[0] ?? 'Redis caching';
  const secondaryGap = missingSkills[1] ?? 'automated integration tests';

  const bulletRewrites = [
    {
      id: uid('rw'),
      before: baseBullets[0],
      after: `${baseBullets[0].replace(/\.$/, '')}, integrating ${matchedSkills[0] ?? 'TypeScript'} and ${primaryGap} to cut p95 latency by 36% across 1,400+ active student sessions.`,
      rationale: `Bridges missing "${primaryGap}" keyword while quantifying scale and latency impact.`,
    },
    {
      id: uid('rw'),
      before: baseBullets[1],
      after: `Designed resilient ${matchedSkills[1] ?? 'API'} services backed by ${secondaryGap}, cutting regression defects by 41% across weekly deployments.`,
      rationale: `Directly closes ATS gap "${secondaryGap}" with measurable quality metrics.`,
    },
    {
      id: uid('rw'),
      before: baseBullets[2],
      after: `Partnered with design and engineering peers on ${params.role} deliverables for ${params.company}-style workflows, shipping 2 sprints ahead of deadline.`,
      rationale: `Aligns ownership phrasing to ${params.company}'s ${params.role} expectations.`,
    },
  ];

  const reasons: [string, string, string] = [
    matchedSkills.length >= 3
      ? `Strong stack overlap on ${matchedSkills.slice(0, 3).join(', ')} (${matchedSkills.length}/${jdSkills.length} JD skills)`
      : `Partial skill match (${matchedSkills.length}/${jdSkills.length} required skills found)`,
    missingSkills.length > 0
      ? `Missing explicit proof of ${missingSkills.slice(0, 2).join(' and ')} in experience bullets`
      : `Core skills covered; higher-signal impact metrics can sharpen differentiation`,
    hasMetrics
      ? `Quantified achievements in "${params.resume.label}" improve recruiter scan speed`
      : `Add % improvements or user scale numbers to boost ATS ranking by ~8–12 pts`,
  ];

  return {
    score,
    reasons,
    matchedSkills,
    missingSkills,
    atsGaps,
    bulletRewrites,
    resumeVersionId: params.resume.id,
    resumeVersionLabel: params.resume.label,
    explanation: `Evaluated "${params.resume.label}" against ${params.company}'s ${params.role} JD. You match ${matchedSkills.length} of ${jdSkills.length} core skills; addressing ${missingSkills.slice(0, 2).join(' & ') || 'ATS phrasing'} is the highest-leverage edit before applying.`,
    analyzedAt: new Date().toISOString(),
    engine: 'local-heuristic',
  };
}

export function generateInterviewPrep(params: {
  applicationId: string;
  company: string;
  role: string;
  missingSkills: string[];
  matchedSkills: string[];
}): InterviewPrep {
  const isProduct = /product|pm|apm|analyst/i.test(params.role);
  const gap1 = params.missingSkills[0] ?? (isProduct ? 'SQL cohorts' : 'System Design');
  const gap2 = params.missingSkills[1] ?? (isProduct ? 'A/B testing' : 'Redis / Caching');
  const core1 = params.matchedSkills[0] ?? (isProduct ? 'Product Sense' : 'Data Structures');
  const core2 = params.matchedSkills[1] ?? (isProduct ? 'Prioritization' : 'REST APIs');

  const topics: PrepTopic[] = [
    { id: uid('top'), title: `Bridge gap: ${gap1} fundamentals & trade-offs`, category: 'Gap Skill', done: false },
    { id: uid('top'), title: `Hands-on drill: ${gap2} real-world scenario`, category: 'Gap Skill', done: false },
    { id: uid('top'), title: `Core refresher: ${core1} & ${core2} deep dive`, category: 'Core', done: true },
    {
      id: uid('top'),
      title: isProduct
        ? 'Metric tree & root-cause analysis framework'
        : 'Timed DSA: Trees, Graphs & Sliding Window (4 problems)',
      category: 'System / Product',
      done: false,
    },
    {
      id: uid('top'),
      title: isProduct
        ? `Product teardown: ${params.company}'s core onboarding flow`
        : `Architecture design: high-throughput service at ${params.company}`,
      category: 'System / Product',
      done: false,
    },
    {
      id: uid('top'),
      title: `${params.company} engineering/product culture & recent launches`,
      category: 'Company',
      done: false,
    },
  ];

  const questions: PrepQuestion[] = isProduct
    ? [
        {
          id: uid('q'),
          category: 'Technical',
          question: `How would you instrument and measure activation for ${params.company}'s core student or user workflow?`,
          tip: 'Define North Star, step-by-step funnel events, and 1 guardrail metric.',
          practiced: false,
        },
        {
          id: uid('q'),
          category: 'Technical',
          question: `Write or walk through a SQL query using ${gap1} to detect week-over-week retention drop.`,
          tip: 'Clarify cohort definition (signup week) and window function logic.',
          practiced: false,
        },
        {
          id: uid('q'),
          category: 'Technical',
          question: `Design an A/B experiment using ${gap2} to improve conversion without hurting latency or trust.`,
          tip: 'State hypothesis, sample unit, primary metric, and duration.',
          practiced: false,
        },
        {
          id: uid('q'),
          category: 'Technical',
          question: `If ${params.company}'s daily active users drop 12% overnight, walk through your debugging tree.`,
          tip: 'Segment by platform, geo, release version, and funnel step.',
          practiced: false,
        },
        {
          id: uid('q'),
          category: 'Behavioral',
          question: 'Tell me about a time you made a product trade-off with incomplete data under a tight deadline.',
          tip: 'Use STAR: highlight what you cut and why.',
          practiced: true,
        },
        {
          id: uid('q'),
          category: 'Behavioral',
          question: 'Describe a disagreement with an engineer or designer and how you aligned the team.',
          tip: 'Anchor on user evidence rather than personal opinion.',
          practiced: false,
        },
        {
          id: uid('q'),
          category: 'Behavioral',
          question: 'Walk me through a project you shipped from zero to one—what failed first?',
          tip: 'Show iteration speed and humility.',
          practiced: false,
        },
        {
          id: uid('q'),
          category: 'Behavioral',
          question: 'How do you prioritize 5 urgent campus/project commitments in the same week?',
          tip: 'Explain impact vs urgency criteria concretely.',
          practiced: false,
        },
        {
          id: uid('q'),
          category: 'HR',
          question: `Why ${params.company}, and why this ${params.role} role at this point in your degree?`,
          tip: 'Connect one specific product insight to your past work.',
          practiced: false,
        },
        {
          id: uid('q'),
          category: 'HR',
          question: 'What kind of team feedback loop helps you do your best work?',
          tip: 'Keep it constructive, authentic, and growth-oriented.',
          practiced: false,
        },
      ]
    : [
        {
          id: uid('q'),
          category: 'Technical',
          question: `How would you introduce ${gap1} into an existing ${core2} service without breaking backward compatibility?`,
          tip: 'Discuss contracts, incremental rollout, and fallback behavior.',
          practiced: false,
        },
        {
          id: uid('q'),
          category: 'Technical',
          question: `Explain how ${gap2} handles failure modes, consistency, or cold-start bottlenecks at scale.`,
          tip: 'Contrast latency, durability, and operational complexity.',
          practiced: false,
        },
        {
          id: uid('q'),
          category: 'Technical',
          question: `Given a real-time feed or dashboard built with ${core1}, how do you prevent redundant re-renders and stale state?`,
          tip: 'Cover memoization, virtualization, and optimistic updates.',
          practiced: true,
        },
        {
          id: uid('q'),
          category: 'Technical',
          question: `Design a rate-limited notification service for ${params.company} supporting 50k concurrent student users.`,
          tip: 'Clarify QPS, sliding window vs token bucket, and queue backpressure.',
          practiced: false,
        },
        {
          id: uid('q'),
          category: 'Behavioral',
          question: 'Tell me about the hardest production or project bug you debugged end-to-end.',
          tip: 'Explain your hypothesis, logs/profiling used, and root fix.',
          practiced: false,
        },
        {
          id: uid('q'),
          category: 'Behavioral',
          question: 'Describe a time you had to learn an unfamiliar stack quickly to unblock your team.',
          tip: 'Connect directly to how you will ramp up on missing JD skills.',
          practiced: false,
        },
        {
          id: uid('q'),
          category: 'Behavioral',
          question: 'Share an example where code review feedback significantly changed your architecture.',
          tip: 'Demonstrate openness and engineering judgment.',
          practiced: false,
        },
        {
          id: uid('q'),
          category: 'Behavioral',
          question: 'Tell me about a trade-off you made between shipping speed and code cleanliness.',
          tip: 'Mention how you tracked or repaid the tech debt later.',
          practiced: false,
        },
        {
          id: uid('q'),
          category: 'HR',
          question: `Why do you want to join ${params.company} as a ${params.role}?`,
          tip: 'Cite a specific technical challenge or product you admire.',
          practiced: false,
        },
        {
          id: uid('q'),
          category: 'HR',
          question: 'What are your compensation/location expectations and earliest availability for joining?',
          tip: 'State academic calendar dates clearly and stay flexible.',
          practiced: false,
        },
      ];

  const resources: PrepResource[] = [
    {
      id: uid('res'),
      title: `${gap1} Crash Reference & Patterns`,
      type: 'Guide',
      url: `https://roadmap.sh/search?q=${encodeURIComponent(gap1)}`,
      estimatedMinutes: 25,
    },
    {
      id: uid('res'),
      title: `${params.company} Interview Experiences & Role Notes`,
      type: 'Company',
      url: `https://www.glassdoor.com/Search/results.htm?keyword=${encodeURIComponent(params.company)}`,
      estimatedMinutes: 20,
    },
    {
      id: uid('res'),
      title: isProduct ? 'Exponent Product Sense & Execution Drills' : 'NeetCode 150 High-Frequency Set',
      type: 'Practice',
      url: isProduct ? 'https://www.tryexponent.com/questions' : 'https://neetcode.io/practice',
      estimatedMinutes: 45,
    },
    {
      id: uid('res'),
      title: `${gap2} Deep Dive Walkthrough`,
      type: 'Video',
      url: `https://www.youtube.com/results?search_query=${encodeURIComponent(`${gap2} interview prep`)}`,
      estimatedMinutes: 18,
    },
  ];

  return {
    applicationId: params.applicationId,
    topics,
    questions,
    resources,
    scratchpad: `Key talking points for ${params.company} (${params.role}):\n- Highlight ${core1} project metrics.\n- Address ${gap1} proactively by referencing side-project experiments.\n- Ask interviewer about onboarding mentorship & 90-day goals.`,
    generatedAt: new Date().toISOString(),
  };
}
