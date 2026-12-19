# Academic Manuscript Copy-Editor & Journal Readiness MCP

Offline, zero-dependency **Model Context Protocol (MCP)** server and free browser tool for non-native researchers preparing manuscripts for **Nature**, **IEEE Transactions**, **Elsevier**, **APA 7th Edition**, and **The Lancet**.

- **Free Interactive Web Checker (no signup, 100% browser-side + Co-Author Share Link):**  
  https://qordjr2037-ctrl.github.io/academic-manuscript-editor-mcp/
- **Full Tracked-Change AI Academic Editing (Free 1,000-word trial, US$29/mo for 100,000 words):**  
  [Try EditDesk Free (1,000 words)](https://4eok.185.8.106.224.sslip.io/h/K119?utm_source=github&utm_medium=readme)

## Tools

| Tool | What it does |
|---|---|
| `audit_manuscript_style` | Detects 23+ common non-native academic English pitfalls (collocations, uncountable plurals, informal phrasal verbs, overclaims), passive voice ratio, hedging density, long sentences (>35 words), and Flesch-Kincaid grade. |
| `check_journal_readiness` | Validates title length, abstract & body word limits, required sections, in-text citations, figure/table callouts, and compliance statements (ethics, COI, data availability, funding) against Nature, IEEE, Elsevier, APA 7, or Lancet. |
| `rewrite_clarity_suggestions` | Replaces 20+ wordy academic filler constructions and non-native errors with concise academic phrasing and returns word-count reduction metrics. |

## Quick Install (MCPB / Claude Desktop / Cursor)

Download the `.mcpb` bundle from [GitHub Releases](https://github.com/qordjr2037-ctrl/academic-manuscript-editor-mcp/releases) or configure stdio directly:

```json
{
  "mcpServers": {
    "academic-manuscript-editor": {
      "command": "node",
      "args": ["/path/to/academic-manuscript-editor-mcp/bin/academic-manuscript-editor-mcp.js"]
    }
  }
}
```

## Privacy & Local Execution

100% offline deterministic analysis in Node.js (zero external dependencies, zero network calls). Manuscripts never leave your machine.

## Need Full Tracked-Change Editing & Editor Notes?

For sentence-by-sentence academic revision with tracked changes, editor comments explaining grammar and word choice, and a pre-submission checklist (editing, not ghostwriting):  
**[EditDesk — Free 1,000-word run, then US$29/month (100,000 words/mo)](https://4eok.185.8.106.224.sslip.io/h/K119?utm_source=github&utm_medium=readme-footer)**
