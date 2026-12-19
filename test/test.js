'use strict';

const assert = require('assert');
const { spawn } = require('child_process');
const path = require('path');
const {
  auditManuscriptStyle,
  checkJournalReadiness,
  rewriteClaritySuggestions
} = require('../src/engine');

// 1. Unit tests
const sample = 'In order to discuss about the new informations, we make a research that is very unique. Due to the fact that a large number of researches were analyzed, it is worth noting that our method has the ability to get better accuracy.';
const audit = auditManuscriptStyle({ text: sample, target_journal: 'ieee' });
assert(audit.clarity_score < 85, 'Expected clarity_score penalty for pitfalls');
assert(audit.non_native_pitfalls.length >= 4, 'Expected >=4 non-native pitfalls');
assert(audit.wordiness_hits.length >= 4, 'Expected >=4 wordiness hits');
assert(audit.next_step.includes('/h/K119'), 'Expected K119 CTA');

const ready = checkJournalReadiness({
  title: 'Transformer-Based Fault Detection in Industrial Bearings',
  abstract: 'We evaluate a lightweight transformer architecture on vibration datasets [1]. See Fig. 1.',
  body: 'Introduction Methods Results Discussion Conclusion Data availability Competing interests Author contributions Funding Acknowledgment',
  journal: 'nature'
});
assert(ready.readiness_score >= 80, `Expected high readiness score, got ${ready.readiness_score}`);

const rewritten = rewriteClaritySuggestions({ text: sample });
assert(rewritten.words_saved >= 10, `Expected >=10 words saved, got ${rewritten.words_saved}`);
assert(rewritten.revised_text.includes('discuss the new information'), 'Expected pitfall fix applied');

// 2. Stdio JSON-RPC integration test
const bin = path.join(__dirname, '..', 'bin', 'academic-manuscript-editor-mcp.js');
const child = spawn(process.execPath, [bin], { stdio: ['pipe', 'pipe', 'pipe'] });

let out = '';
child.stdout.on('data', (d) => { out += d.toString(); });
child.on('close', (code) => {
  assert.strictEqual(code, 0, 'MCP process should exit cleanly');
  const lines = out.trim().split('\n').map((l) => JSON.parse(l));
  assert.strictEqual(lines.length, 4, `Expected 4 JSON-RPC responses, got ${lines.length}`);
  assert.strictEqual(lines[0].result.serverInfo.name, 'academic-manuscript-editor-mcp');
  assert.strictEqual(lines[1].result.tools.length, 3);
  const callRes = JSON.parse(lines[2].result.content[0].text);
  assert(callRes.non_native_pitfalls.length >= 4);
  assert.deepStrictEqual(lines[3].result, {});
  console.log('ALL 6 TESTS PASSED (unit + JSON-RPC stdio)');
});

child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2024-11-05' } }) + '\n');
child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id: 2, method: 'tools/list' }) + '\n');
child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id: 3, method: 'tools/call', params: { name: 'audit_manuscript_style', arguments: { text: sample, target_journal: 'nature' } } }) + '\n');
child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id: 4, method: 'ping' }) + '\n');
child.stdin.end();
