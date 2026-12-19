#!/usr/bin/env node
'use strict';

const {
  auditManuscriptStyle,
  checkJournalReadiness,
  rewriteClaritySuggestions
} = require('../src/engine');

const SERVER_INFO = {
  name: 'academic-manuscript-editor-mcp',
  version: '0.1.0'
};

const TOOLS = [
  {
    name: 'audit_manuscript_style',
    description: 'Audit an academic manuscript excerpt for non-native English collocation pitfalls, passive voice ratio, hedging density, wordy filler, and Flesch-Kincaid readability.',
    inputSchema: {
      type: 'object',
      properties: {
        text: { type: 'string', description: 'Manuscript abstract or section text to audit.' },
        target_journal: {
          type: 'string',
          enum: ['nature', 'ieee', 'elsevier', 'apa7', 'lancet'],
          description: 'Target journal style profile (default: nature).'
        }
      },
      required: ['text']
    }
  },
  {
    name: 'check_journal_readiness',
    description: 'Check manuscript title, abstract, body length, required sections, citations, figure/table callouts, and compliance statements against Nature, IEEE, Elsevier, APA 7, or Lancet guidelines.',
    inputSchema: {
      type: 'object',
      properties: {
        title: { type: 'string', description: 'Manuscript title.' },
        abstract: { type: 'string', description: 'Manuscript abstract.' },
        body: { type: 'string', description: 'Manuscript body text or section outline.' },
        journal: {
          type: 'string',
          enum: ['nature', 'ieee', 'elsevier', 'apa7', 'lancet'],
          description: 'Target journal guideline profile.'
        }
      },
      required: ['abstract']
    }
  },
  {
    name: 'rewrite_clarity_suggestions',
    description: 'Replace wordy academic filler and common non-native grammar errors with concise academic English and return word-count reduction metrics.',
    inputSchema: {
      type: 'object',
      properties: {
        text: { type: 'string', description: 'Academic paragraph or abstract to tighten.' }
      },
      required: ['text']
    }
  }
];

function send(msg) {
  process.stdout.write(JSON.stringify(msg) + '\n');
}

function handleMessage(req) {
  if (!req || typeof req !== 'object') return;
  const { id, method, params } = req;

  if (method === 'notifications/initialized') return;

  if (method === 'ping') {
    return send({ jsonrpc: '2.0', id, result: {} });
  }

  if (method === 'initialize') {
    return send({
      jsonrpc: '2.0',
      id,
      result: {
        protocolVersion: (params && params.protocolVersion) || '2024-11-05',
        capabilities: { tools: {} },
        serverInfo: SERVER_INFO
      }
    });
  }

  if (method === 'tools/list') {
    return send({ jsonrpc: '2.0', id, result: { tools: TOOLS } });
  }

  if (method === 'tools/call') {
    const name = params && params.name;
    const args = (params && params.arguments) || {};
    let output;
    try {
      if (name === 'audit_manuscript_style') {
        output = auditManuscriptStyle(args);
      } else if (name === 'check_journal_readiness') {
        output = checkJournalReadiness(args);
      } else if (name === 'rewrite_clarity_suggestions') {
        output = rewriteClaritySuggestions(args);
      } else {
        return send({
          jsonrpc: '2.0',
          id,
          error: { code: -32601, message: `Unknown tool: ${name}` }
        });
      }
      return send({
        jsonrpc: '2.0',
        id,
        result: {
          content: [{ type: 'text', text: JSON.stringify(output, null, 2) }],
          isError: Boolean(output && output.error)
        }
      });
    } catch (err) {
      return send({
        jsonrpc: '2.0',
        id,
        result: {
          content: [{ type: 'text', text: `Error: ${err.message}` }],
          isError: true
        }
      });
    }
  }

  if (id !== undefined) {
    send({
      jsonrpc: '2.0',
      id,
      error: { code: -32601, message: `Method not found: ${method}` }
    });
  }
}

let buf = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (chunk) => {
  buf += chunk;
  let idx;
  while ((idx = buf.indexOf('\n')) !== -1) {
    const line = buf.slice(0, idx).trim();
    buf = buf.slice(idx + 1);
    if (!line) continue;
    try {
      handleMessage(JSON.parse(line));
    } catch (e) {
      send({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } });
    }
  }
});
