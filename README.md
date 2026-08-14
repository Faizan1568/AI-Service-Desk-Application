# 🤖 AI-Powered Service Desk

> DigiPlus Technical Assessment — DJSCE Placements  
> A MERN stack application that uses AI to assist support engineers in handling IT incidents.

![Stack](https://img.shields.io/badge/Stack-MERN-green)
![AI](https://img.shields.io/badge/AI-Gemini%20%7C%20OpenAI-purple)

---

## 📋 Overview

Support teams receive technical issues in natural language and need to quickly understand, prioritize, and resolve them. This application:

- 🎫 **Creates & persists** support incidents/tickets
- 📊 **Views & manages** incident lifecycle (open → in progress → resolved)
- 🤖 **Auto-analyzes** incidents using AI (summary, priority, category, investigation steps)
- 📚 **Maintains a knowledge base** of support articles
- 🔗 **Connects incidents** to relevant KB articles via AI semantic matching
- ✅ **Records resolution** outcomes with AI-assisted suggestions
- 🔍 **Detects similar/duplicate** incidents (optional enhancement)

---

## 🏗️ Architecture

```
┌─────────────────┐     REST API      ┌──────────────────┐
│  React Frontend │ ◄──────────────► │  Express Backend  │
│  (Vite + TW)    │                   │  (Node.js)        │
└─────────────────┘                   └────────┬─────────┘
                                               │
                                    ┌──────────┼──────────┐
                                    ▼          ▼          ▼
                              ┌─────────┐ ┌────────┐ ┌─────────┐
                              │ MongoDB │ │ Gemini │ │ OpenAI  │
                              │         │ │  API   │ │  API    │
                              └─────────┘ └────────┘ └─────────┘
```

### Tech Stack

| Layer      | Technology                          |
|------------|-------------------------------------|
| Frontend   | React 18, Vite, Tailwind CSS        |
| Backend    | Node.js, Express.js                 |
| Database   | MongoDB with Mongoose ODM           |
| AI         | Google Gemini (default) or OpenAI   |
| Validation | express-validator                   |

---

## 🤖 AI Approach

AI is integrated as a **core feature**, not simulated with hard-coded rules:

1. **Incident Analysis** — On ticket creation (or manual trigger), the AI:
   - Summarizes the issue in plain language
   - Suggests priority and category
   - Proposes investigation steps and root cause hypothesis
   - Matches relevant knowledge base articles by semantic understanding

2. **Resolution Suggestions** — AI generates resolution steps based on incident context + matched KB articles

3. **Duplicate Detection** — AI compares incident descriptions to find similar/duplicate tickets

### AI Provider Configuration

The app supports two providers (configured via `.env`):

| Provider | Env Variable       | Get API Key                                      |
|----------|--------------------|--------------------------------------------------|
| Gemini   | `GEMINI_API_KEY`   | [Google AI Studio](https://aistudio.google.com/apikey) (Free) |
| OpenAI   | `OPENAI_API_KEY`   | [OpenAI Platform](https://platform.openai.com/api-keys)     |

Set `AI_PROVIDER=gemini` or `AI_PROVIDER=openai` in your `.env` file.

---

## 🚀 Setup & Run Instructions

### Prerequisites

- **Node.js** v18+ ([download](https://nodejs.org/))
- **MongoDB** v6+ ([download](https://www.mongodb.com/try/download/community) or use [MongoDB Atlas](https://www.mongodb.com/atlas) free tier)
- **AI API Key** — Gemini (free) recommended

### 1. Clone & Install

```bash
cd AI-Powered-Service-DESK
npm run install:all
```

### 2. Configure Environment

```bash
# Copy example env file to backend
copy .env.example backend\.env    # Windows
# cp .env.example backend/.env    # Mac/Linux
```

Edit `backend/.env`:

```env
MONGODB_URI=mongodb://localhost:27017/service-desk
PORT=5000
AI_PROVIDER=gemini
GEMINI_API_KEY=your_actual_api_key_here
```

### 3. Start MongoDB

```bash
# If installed locally, ensure MongoDB service is running
# Windows: net start MongoDB
# Mac: brew services start mongodb-community
# Or use MongoDB Atlas connection string in MONGODB_URI
```

### 4. Seed Sample Data

```bash
npm run seed
```

This creates 8 knowledge base articles and 8 sample incidents (inspired by the [help-desk-tickets dataset](https://huggingface.co/datasets/mindweave/help-desk-tickets)).

### 5. Run the Application

**Terminal 1 — Backend:**
```bash
npm run dev:backend
```

**Terminal 2 — Frontend:**
```bash
npm run dev:frontend
```

Open **http://localhost:3000** in your browser 🎉

---

## 📡 API Endpoints

### Incidents

| Method | Endpoint                          | Description                |
|--------|-----------------------------------|----------------------------|
| GET    | `/api/incidents`                  | List all incidents         |
| GET    | `/api/incidents/stats`            | Dashboard statistics       |
| GET    | `/api/incidents/:id`              | Get incident by ID         |
| POST   | `/api/incidents`                  | Create new incident        |
| PUT    | `/api/incidents/:id`              | Update incident            |
| DELETE | `/api/incidents/:id`              | Delete incident            |
| POST   | `/api/incidents/:id/analyze`      | 🤖 Run AI analysis         |
| POST   | `/api/incidents/:id/resolve`      | Record resolution          |
| POST   | `/api/incidents/:id/suggest-resolution` | 🤖 AI resolution suggestion |
| GET    | `/api/incidents/:id/similar`      | 🤖 Find similar incidents  |

### Knowledge Base

| Method | Endpoint              | Description           |
|--------|-----------------------|-----------------------|
| GET    | `/api/knowledge`      | List all articles     |
| GET    | `/api/knowledge/:id`  | Get article by ID     |
| POST   | `/api/knowledge`      | Create article        |
| PUT    | `/api/knowledge/:id`  | Update article        |
| DELETE | `/api/knowledge/:id`  | Delete article        |

---

## 📁 Project Structure

```
AI-Powered-Service-DESK/
├── backend/
│   ├── config/db.js          # MongoDB connection
│   ├── models/               # Mongoose schemas
│   │   ├── Incident.js
│   │   └── KnowledgeArticle.js
│   ├── routes/               # Express routes
│   │   ├── incidents.js
│   │   └── knowledge.js
│   ├── services/
│   │   └── aiService.js      # 🤖 AI integration layer
│   ├── middleware/
│   │   └── errorHandler.js
│   ├── seed/seedData.js      # Sample data seeder
│   └── server.js             # Entry point
├── frontend/
│   ├── src/
│   │   ├── api/client.js     # Axios API client
│   │   ├── components/       # Reusable UI components
│   │   ├── pages/            # Route pages
│   │   └── utils/            # Helpers & badges
│   └── index.html
├── .env.example
└── README.md
```

---

## 🎯 Design Decisions & Trade-offs

| Decision | Rationale |
|----------|-----------|
| **Gemini as default AI** | Free tier available, good JSON output, fast responses |
| **MongoDB** | Flexible schema for nested AI analysis & resolution objects |
| **Auto-analyze on create** | Immediate AI value for every new ticket |
| **Text search + AI matching** | MongoDB text index for KB search; AI for semantic article linking |
| **No authentication** | Kept scope manageable for 3.5hr assessment; easily extendable |
| **Emojis in UI** | Per assignment requirement ✨ |

---

## ⚠️ Assumptions & Known Limitations

### Assumptions
- Single support engineer use (no multi-user auth)
- English-language incidents only
- Knowledge base articles are manually curated (not auto-generated)
- AI API key is available at runtime

### Limitations
- No real-time notifications or WebSocket updates
- Similar incident detection limited to 20 recent tickets (API cost control)
- No vector embeddings for KB (uses prompt-based semantic matching instead)
- No automated testing suite (manual testing recommended)
- Rate limits apply based on AI provider free tier

---

## 🧪 Testing the AI Features

1. **Create a ticket**: Go to ➕ New Ticket, describe a VPN or email issue
2. **AI Analysis**: Automatically runs on submit — check summary, priority, investigation steps
3. **KB Matching**: AI links relevant articles (e.g., VPN issue → VPN Troubleshooting article)
4. **Resolution**: Click ✅ Resolve → 🤖 AI Suggest Resolution
5. **Duplicates**: Click 🔍 Find Similar on an existing ticket

---

## 👨‍💻 Author

Built for **DigiPlus — DJSCE Placements Technical Assessment**
