# Call prep desk

A small chat that helps a sales rep before a call. It reads account notes through an MCP server and answers
"who is overdue?" or "prep me for this call". Built with [AI Connect](https://github.com/tensorpass/aiconnect).

All accounts in `accounts.mjs` are made up.

## Why

Before a call I want three things: where the deal stands, what I still don't know, and what I promised to do next.
That is usually spread across notes. This puts it behind one question.

## Run

```bash
npm install
npm start      # http://localhost:7110
npm test
```

Answers run on your own AI account through AI Wallet or OpenRouter.

## Choices

- **Dates are computed in code**, not by the model, so "overdue" is never a guess. Dates are in UTC.
- **Read-only tools.** The chat cannot change an account.
- **Local only.** The server listens on 127.0.0.1 and refuses other websites, because account notes are private.
- **No free answers**, since questions carry account data.

## Limits

- Notes live in a file. A CRM connection would be the next step.
- No login, so do not host it on a public address with real data.
- The tools are tested. Chat answers depend on the model you connect and are not covered by tests.

Server layout follows the Web Components example in AI Connect (Apache-2.0).
