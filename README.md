# NSIC Website Chatbot

A chatbot for [The National Small Industries Corporation Ltd. (NSIC)](https://www.nsic.co.in/) that:
- Answers MSME and visitor questions about NSIC schemes, Single Point Registration (SPRS), Raw Material Assistance, MSME Global Mart, NTSC training centres, tenders, and offices
- Handles greetings and common conversational messages without requiring an LLM API key
- Uses recent conversation details to understand follow-up questions
- Provides grounded answers directly from `https://www.nsic.co.in/` website content stored in `server/knowledge-base/`
- Collects callback/enquiry lead information naturally during the conversation

## How it works

```
Browser (any website)
   └─ widget/embed.js  →  single <script> tag, floating chat bubble
        │  POST /api/chat { sessionId, message }
        ▼
server/  (Node + Express)
   ├─ knowledgeBase.js   loads knowledge-base/*.json, does TF-IDF retrieval per question
   ├─ systemPrompt.js     builds the instructions + relevant NSIC KB facts for this turn
   ├─ llmClient.js        calls Groq or OpenRouter (OpenAI-compatible /chat/completions)
   └─ leadsStore.js       appends captured leads to data/leads.jsonl
```

## 1. Knowledge base (`server/knowledge-base/`)

`server/knowledge-base/` contains the NSIC data scraped from `https://www.nsic.co.in/`:

| File | Contents |
|---|---|
| `nsic-pages.json` | Full crawled text, tables, and links from 82 pages on `https://www.nsic.co.in/` |
| `company.json` | NSIC corporate profile, mission, key portals, and head office contact details |
| `schemes.json` | Structured index of all 18 NSIC schemes (SPRS, RMA, IMSS, AWRT, Bill Discounting, NSSH, MSME Global Mart, etc.) |
| `centres.json` | NSIC Technical Services Centres (NTSCs), Technology Incubation, EOP, and Material Testing Labs |
| `faqs.json` | Common NSIC Q&A pairs |

To refresh the knowledge base from `https://www.nsic.co.in/`:

```sh
cd server
npm run import:site
```

## 2. Set up the server

Requires Node.js 18+.

```sh
cd server
npm install
cp .env.example .env
```

Edit `server/.env`:
- `LLM_PROVIDER` — `groq` or `openrouter`
- `LLM_API_KEY` — API key from Groq or OpenRouter
- `LLM_MODEL` — defaults to `openai/gpt-oss-20b` (Groq) or `meta-llama/llama-3.1-8b-instruct` (OpenRouter)
- `ADMIN_TOKEN` — secret token for viewing captured leads
- `ALLOWED_ORIGINS` — comma-separated list of allowed origins (use `*` for local testing)

Run it:

```sh
npm start
```

## 3. Build & Embed the widget

```sh
npm install
npm run build
```

Add this line before `</body>` on any page:

```html
<script src="https://YOUR-SERVER-DOMAIN/widget/embed.js" data-api-base="https://YOUR-SERVER-DOMAIN"></script>
```
