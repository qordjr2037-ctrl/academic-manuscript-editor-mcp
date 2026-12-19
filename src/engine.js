'use strict';

const CTA_URL = 'https://4eok.185.8.106.224.sslip.io/h/K119?utm_source=mcp-registry&utm_medium=tool-output';

// Common non-native academic English collocation & grammar pitfalls
const PITFALLS = [
  { re: /\bdiscuss(?:ed|ing|es)?\s+about\b/gi, issue: 'Redundant preposition ("discuss about")', fix: 'Use "discuss" directly (e.g., "discuss the results").' },
  { re: /\binformations\b/gi, issue: 'Uncountable plural ("informations")', fix: 'Use "information" or "pieces of information".' },
  { re: /\bresearches\b/gi, issue: 'Uncountable plural ("researches")', fix: 'Use "research", "studies", or "investigations".' },
  { re: /\bequipments\b/gi, issue: 'Uncountable plural ("equipments")', fix: 'Use "equipment" or "instruments".' },
  { re: /\bevidences\b/gi, issue: 'Uncountable plural ("evidences")', fix: 'Use "evidence" or "lines of evidence".' },
  { re: /\bmake\s+a\s+research\b/gi, issue: 'Non-native collocation ("make a research")', fix: 'Use "conduct research" or "perform a study".' },
  { re: /\bdo\s+an\s+experiment\b/gi, issue: 'Informal collocation ("do an experiment")', fix: 'Use "conduct an experiment" or "perform an experiment".' },
  { re: /\baccording\s+to\s+me\b/gi, issue: 'Informal/non-academic phrasing ("according to me")', fix: 'Use "our findings suggest" or "in our analysis".' },
  { re: /\bvery\s+unique\b/gi, issue: 'Absolute modifier ("very unique")', fix: 'Use "unique" or "distinctive".' },
  { re: /\bmore\s+better\b/gi, issue: 'Double comparative ("more better")', fix: 'Use "better" or "substantially improved".' },
  { re: /\bnowadays\b/gi, issue: 'Informal adverb ("nowadays")', fix: 'Use "currently", "in recent years", or "recently".' },
  { re: /\ba\s+lot\s+of\b/gi, issue: 'Informal quantifier ("a lot of")', fix: 'Use "numerous", "substantial", or a specific count.' },
  { re: /\bget\s+better\b/gi, issue: 'Informal verb ("get better")', fix: 'Use "improve" or "increase".' },
  { re: /\bfind\s+out\b/gi, issue: 'Phrasal verb ("find out")', fix: 'Use "determine", "identify", or "establish".' },
  { re: /\bpoint\s+out\b/gi, issue: 'Phrasal verb ("point out")', fix: 'Use "indicate", "note", or "demonstrate".' },
  { re: /\bbring\s+about\b/gi, issue: 'Phrasal verb ("bring about")', fix: 'Use "induce", "cause", or "produce".' },
  { re: /\bmoreover,\s+also\b/gi, issue: 'Redundant transition ("moreover, also")', fix: 'Use "moreover," or "furthermore,".' },
  { re: /\bin\s+the\s+other\s+hand\b/gi, issue: 'Preposition error ("in the other hand")', fix: 'Use "on the other hand".' },
  { re: /\bdepend(?:s|ed|ing)?\s+of\b/gi, issue: 'Preposition error ("depend of")', fix: 'Use "depend on".' },
  { re: /\bconsist(?:s|ed|ing)?\s+in\s+the\s+fact\b/gi, issue: 'Wordy/non-native ("consist in the fact")', fix: 'State the mechanism directly.' },
  { re: /\bproven\s+that\b/gi, issue: 'Overclaim ("proven that")', fix: 'Use "demonstrated that", "indicated that", or "supported the hypothesis that".' },
  { re: /\bobviously\b/gi, issue: 'Unsupported assertion ("obviously")', fix: 'Remove or cite supporting data.' },
  { re: /\bdata\s+is\b/gi, issue: 'Journal style note ("data is")', fix: 'In Nature/IEEE/APA, "data" is often treated as plural ("data are"); verify journal style.' }
];

// Wordy academic filler -> concise academic replacement
const WORDINESS = [
  { re: /\bin\s+order\s+to\b/gi, replace: 'to', saved: 2 },
  { re: /\bdue\s+to\s+the\s+fact\s+that\b/gi, replace: 'because', saved: 4 },
  { re: /\bowing\s+to\s+the\s+fact\s+that\b/gi, replace: 'because', saved: 4 },
  { re: /\bin\s+spite\s+of\s+the\s+fact\s+that\b/gi, replace: 'although', saved: 5 },
  { re: /\ba\s+large\s+number\s+of\b/gi, replace: 'many', saved: 3 },
  { re: /\ba\s+majority\s+of\b/gi, replace: 'most', saved: 2 },
  { re: /\bat\s+the\s+present\s+time\b/gi, replace: 'currently', saved: 3 },
  { re: /\bfor\s+the\s+purpose\s+of\b/gi, replace: 'for', saved: 3 },
  { re: /\bin\s+the\s+event\s+that\b/gi, replace: 'if', saved: 3 },
  { re: /\bit\s+is\s+worth\s+noting\s+that\b/gi, replace: 'notably,', saved: 4 },
  { re: /\bit\s+should\s+be\s+noted\s+that\b/gi, replace: 'notably,', saved: 4 },
  { re: /\bhas\s+the\s+ability\s+to\b/gi, replace: 'can', saved: 3 },
  { re: /\bhave\s+the\s+ability\s+to\b/gi, replace: 'can', saved: 3 },
  { re: /\bmake\s+use\s+of\b/gi, replace: 'use', saved: 2 },
  { re: /\bprior\s+to\b/gi, replace: 'before', saved: 1 },
  { re: /\bsubsequent\s+to\b/gi, replace: 'after', saved: 1 },
  { re: /\bin\s+close\s+proximity\s+to\b/gi, replace: 'near', saved: 3 },
  { re: /\bwith\s+regard\s+to\b/gi, replace: 'regarding', saved: 2 },
  { re: /\bin\s+the\s+context\s+of\b/gi, replace: 'in', saved: 3 },
  { re: /\bplay\s+an\s+important\s+role\s+in\b/gi, replace: 'shape', saved: 4 }
];

const HEDGING_WORDS = /\b(may|might|could|possibly|potentially|appear(?:s|ed)?|seem(?:s|ed)?|suggest(?:s|ed)?|likely|presumably|roughly|approximately)\b/gi;
const PASSIVE_RE = /\b(is|are|was|were|be|been|being)\s+([a-z]+ed|shown|found|observed|measured|reported|tested|analyzed|evaluated|used|done|made|seen|known|given|taken)\b/gi;

const JOURNALS = {
  nature: {
    name: 'Nature',
    abstractMaxWords: 200,
    titleMaxChars: 90,
    bodyMaxWords: 4500,
    requiredSections: ['abstract', 'introduction', 'results', 'discussion', 'methods'],
    requiredStatements: ['data availability', 'competing interests', 'author contributions']
  },
  ieee: {
    name: 'IEEE Transactions',
    abstractMaxWords: 250,
    titleMaxChars: 140,
    bodyMaxWords: 8000,
    requiredSections: ['abstract', 'introduction', 'methodology', 'results', 'conclusion'],
    requiredStatements: ['funding', 'acknowledgment']
  },
  elsevier: {
    name: 'Elsevier (Standard Research Article)',
    abstractMaxWords: 250,
    titleMaxChars: 150,
    bodyMaxWords: 6000,
    requiredSections: ['abstract', 'introduction', 'methods', 'results', 'discussion', 'conclusion'],
    requiredStatements: ['declaration of competing interest', 'data availability', 'funding']
  },
  apa7: {
    name: 'APA 7th Edition',
    abstractMaxWords: 250,
    titleMaxChars: 120,
    bodyMaxWords: 7000,
    requiredSections: ['abstract', 'introduction', 'method', 'results', 'discussion'],
    requiredStatements: ['ethics', 'conflict of interest', 'data availability']
  },
  lancet: {
    name: 'The Lancet',
    abstractMaxWords: 300,
    titleMaxChars: 120,
    bodyMaxWords: 3500,
    requiredSections: ['background', 'methods', 'findings', 'interpretation'],
    requiredStatements: ['funding', 'ethics', 'data sharing', 'declaration of interests']
  }
};

function countWords(text) {
  const m = String(text || '').trim().match(/\b[\w'-]+\b/g);
  return m ? m.length : 0;
}

function splitSentences(text) {
  return String(text || '')
    .replace(/\s+/g, ' ')
    .trim()
    .split(/(?<=[.!?])\s+/)
    .filter(Boolean);
}

function estimateSyllables(word) {
  const w = word.toLowerCase().replace(/[^a-z]/g, '');
  if (!w) return 0;
  if (w.length <= 3) return 1;
  const cleaned = w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '').replace(/^y/, '');
  const m = cleaned.match(/[aeiouy]{1,2}/g);
  return Math.max(1, m ? m.length : 1);
}

function auditManuscriptStyle({ text, target_journal = 'nature' }) {
  const raw = String(text || '').trim();
  if (!raw) {
    return { error: 'text is required and cannot be empty.' };
  }
  const words = countWords(raw);
  const sentences = splitSentences(raw);
  const sentCount = Math.max(1, sentences.length);
  const avgSentLen = +(words / sentCount).toFixed(1);
  const longSentences = sentences.filter((s) => countWords(s) > 35);

  const wordTokens = raw.match(/\b[a-zA-Z]+\b/g) || [];
  const syllables = wordTokens.reduce((acc, w) => acc + estimateSyllables(w), 0);
  const fkGrade = wordTokens.length > 0
    ? +(0.39 * (wordTokens.length / sentCount) + 11.8 * (syllables / wordTokens.length) - 15.59).toFixed(1)
    : 0;

  const passiveMatches = raw.match(PASSIVE_RE) || [];
  const passiveRatio = +((passiveMatches.length / sentCount) * 100).toFixed(1);

  const hedgingMatches = raw.match(HEDGING_WORDS) || [];
  const hedgingPer100 = words > 0 ? +((hedgingMatches.length / words) * 100).toFixed(1) : 0;

  const pitfallsFound = [];
  for (const p of PITFALLS) {
    const matches = raw.match(p.re);
    if (matches && matches.length > 0) {
      pitfallsFound.push({
        matched: matches[0],
        count: matches.length,
        issue: p.issue,
        suggestion: p.fix
      });
    }
  }

  const wordyFound = [];
  for (const w of WORDINESS) {
    const matches = raw.match(w.re);
    if (matches && matches.length > 0) {
      wordyFound.push({
        phrase: matches[0],
        count: matches.length,
        replace_with: w.replace,
        words_saved: w.saved * matches.length
      });
    }
  }

  let score = 100;
  score -= Math.min(35, pitfallsFound.reduce((a, x) => a + x.count * 5, 0));
  score -= Math.min(20, wordyFound.reduce((a, x) => a + x.count * 3, 0));
  score -= Math.min(15, longSentences.length * 4);
  if (passiveRatio > 45) score -= Math.min(15, Math.round((passiveRatio - 45) * 0.4));
  if (avgSentLen > 28) score -= Math.min(10, Math.round((avgSentLen - 28) * 1.2));
  score = Math.max(15, Math.min(100, score));

  const journalKey = String(target_journal || 'nature').toLowerCase();
  const journal = JOURNALS[journalKey] || JOURNALS.nature;

  return {
    target_journal: journal.name,
    clarity_score: score,
    metrics: {
      words,
      sentences: sentCount,
      avg_sentence_length: avgSentLen,
      long_sentences_over_35w: longSentences.length,
      flesch_kincaid_grade: fkGrade,
      passive_voice_clauses: passiveMatches.length,
      passive_per_sentence_pct: passiveRatio,
      hedging_per_100_words: hedgingPer100
    },
    non_native_pitfalls: pitfallsFound,
    wordiness_hits: wordyFound,
    long_sentence_samples: longSentences.slice(0, 3).map((s) => ({
      words: countWords(s),
      excerpt: s.slice(0, 140) + (s.length > 140 ? '...' : '')
    })),
    next_step: `Need tracked-change academic editing with line-by-line editor notes (free 1,000-word trial, then US$29/mo for 100,000 words)? Try EditDesk: ${CTA_URL}`
  };
}

function checkJournalReadiness({ title = '', abstract = '', body = '', journal = 'nature' }) {
  const key = String(journal || 'nature').toLowerCase();
  const spec = JOURNALS[key] || JOURNALS.nature;
  const fullText = `${title}\n${abstract}\n${body}`.toLowerCase();

  const titleChars = String(title || '').trim().length;
  const abstractWords = countWords(abstract);
  const bodyWords = countWords(body);

  const checks = [];
  let passed = 0;

  function addCheck(name, ok, detail) {
    if (ok) passed += 1;
    checks.push({ check: name, status: ok ? 'PASS' : 'FAIL', detail });
  }

  addCheck(
    'Title length',
    titleChars > 10 && titleChars <= spec.titleMaxChars,
    `${titleChars} chars (recommended 11-${spec.titleMaxChars} chars for ${spec.name})`
  );
  addCheck(
    'Abstract word limit',
    abstractWords > 0 && abstractWords <= spec.abstractMaxWords,
    `${abstractWords} words (max ${spec.abstractMaxWords} for ${spec.name})`
  );
  addCheck(
    'Body word limit',
    bodyWords === 0 ? false : bodyWords <= spec.bodyMaxWords,
    bodyWords === 0 ? 'Body text omitted' : `${bodyWords} words (max ${spec.bodyMaxWords} for ${spec.name})`
  );

  const missingSections = spec.requiredSections.filter((sec) => !fullText.includes(sec));
  addCheck(
    'Required sections',
    missingSections.length === 0,
    missingSections.length === 0
      ? `All ${spec.requiredSections.length} sections detected`
      : `Missing section keywords: ${missingSections.join(', ')}`
  );

  const missingStatements = spec.requiredStatements.filter((st) => !fullText.includes(st));
  addCheck(
    'Compliance statements',
    missingStatements.length === 0,
    missingStatements.length === 0
      ? 'All compliance statements detected'
      : `Missing: ${missingStatements.join(', ')}`
  );

  const hasCitations = /\[\d+\]|\([A-Z][a-z]+(?:\s+et\s+al\.)?,\s*\d{4}\)/.test(`${abstract} ${body}`);
  addCheck(
    'In-text citations',
    hasCitations,
    hasCitations ? 'Citation markers detected' : 'No numbered [1] or author-year (Smith, 2024) citations found'
  );

  const hasFigTable = /\b(fig(?:ure)?\.?\s*\d+|table\s*\d+)\b/i.test(`${abstract} ${body}`);
  addCheck(
    'Figure/Table cross-references',
    hasFigTable,
    hasFigTable ? 'Figure/Table references detected' : 'No Figure/Table callouts detected'
  );

  const readinessScore = Math.round((passed / checks.length) * 100);

  return {
    journal: spec.name,
    readiness_score: readinessScore,
    passed_checks: passed,
    total_checks: checks.length,
    checks,
    next_step: `Get a full pre-submission journal checklist + tracked-change manuscript edit (free 1,000-word run): ${CTA_URL}`
  };
}

function rewriteClaritySuggestions({ text }) {
  const raw = String(text || '').trim();
  if (!raw) {
    return { error: 'text is required and cannot be empty.' };
  }
  let revised = raw;
  const edits = [];

  for (const w of WORDINESS) {
    const matches = revised.match(w.re);
    if (matches && matches.length > 0) {
      edits.push({
        original: matches[0],
        replacement: w.replace,
        occurrences: matches.length,
        reason: 'Concise academic phrasing'
      });
      revised = revised.replace(w.re, (m) => {
        if (m[0] === m[0].toUpperCase()) {
          return w.replace.charAt(0).toUpperCase() + w.replace.slice(1);
        }
        return w.replace;
      });
    }
  }

  // Also apply safe deterministic non-native fixes
  const SAFE_FIXES = [
    { re: /\bdiscuss\s+about\b/gi, rep: 'discuss', reason: 'Remove redundant preposition' },
    { re: /\bdiscussed\s+about\b/gi, rep: 'discussed', reason: 'Remove redundant preposition' },
    { re: /\binformations\b/gi, rep: 'information', reason: 'Uncountable noun' },
    { re: /\bresearches\b/gi, rep: 'studies', reason: 'Uncountable noun' },
    { re: /\bequipments\b/gi, rep: 'equipment', reason: 'Uncountable noun' },
    { re: /\bevidences\b/gi, rep: 'evidence', reason: 'Uncountable noun' },
    { re: /\bvery\s+unique\b/gi, rep: 'unique', reason: 'Absolute modifier' },
    { re: /\bin\s+the\s+other\s+hand\b/gi, rep: 'on the other hand', reason: 'Standard academic preposition' }
  ];

  for (const f of SAFE_FIXES) {
    const matches = revised.match(f.re);
    if (matches && matches.length > 0) {
      edits.push({
        original: matches[0],
        replacement: f.rep,
        occurrences: matches.length,
        reason: f.reason
      });
      revised = revised.replace(f.re, f.rep);
    }
  }

  const origWords = countWords(raw);
  const newWords = countWords(revised);
  const saved = Math.max(0, origWords - newWords);
  const reductionPct = origWords > 0 ? +((saved / origWords) * 100).toFixed(1) : 0;

  return {
    original_words: origWords,
    revised_words: newWords,
    words_saved: saved,
    reduction_pct: reductionPct,
    edits_applied: edits,
    revised_text: revised,
    next_step: `For deep sentence-level academic editing with editor comments (free 1,000-word edit, US$29/mo for 100k words): ${CTA_URL}`
  };
}

module.exports = {
  auditManuscriptStyle,
  checkJournalReadiness,
  rewriteClaritySuggestions,
  JOURNALS,
  CTA_URL
};
