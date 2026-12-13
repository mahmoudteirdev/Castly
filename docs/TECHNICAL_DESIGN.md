# Technical Design — Castly

## 1. System Architecture

Castly is a React SPA built with Vite and deployed on Vercel with serverless endpoints (`/api/ai`, `/api/rss`). It acts as an intelligence and discovery layer that connects listeners to **original podcasts and episodes** across Apple Podcasts, RSS feeds, Spotify, and YouTube.

```mermaid
flowchart LR
  User["Listener / Browser"] --> SPA["Castly React SPA (Vite + React 18)"]
  SPA -->|"Multi-Source Search & Charts"| SRC["/api/sources & /api/charts"]
  SRC --> ITUNES["Apple Podcasts & Top Charts (No Key)"]
  SRC --> PI["Podcast Index 4M+ Shows (Free Key)"]
  SRC --> FYYD["Fyyd Open Directory (No Key)"]
  SPA -->|"RSS Feed & Website Link"| RSS["/api/rss (Vercel Serverless)"]
  SPA -->|"Optional Episode Summary / Chat"| AI["/api/ai (Gemini / OpenAI or Local Fallback)"]
  SPA -->|"Persist Library, Collections & Reviews"| LS[("localStorage")]
  SPA -->|"Redirect to Original Podcast"| ORIG["Official Site / Apple / Spotify / YouTube / RSS / Pocket Casts / Overcast"]
```

---

## 2. Critical Flow — Discovery to Original Podcast & AI Intelligence

```mermaid
sequenceDiagram
  autonumber
  actor Listener
  participant UI as Castly UI (Search / Atlas)
  participant API as iTunes Search & Lookup API
  participant AI as /api/ai or Grounded Fallback
  participant Orig as Original Podcast Platform

  Listener->>UI: Enter natural-language query or click country
  UI->>API: GET /search?media=podcast&term=...
  API-->>UI: Live podcasts (appleUrl, rssUrl, artwork, episodes)
  Listener->>UI: Open Podcast Profile
  UI->>API: GET /lookup?id=...&entity=podcastEpisode
  API-->>UI: Real episodes (trackViewUrl, summary, duration)
  Listener->>UI: Ask AI in Episode Chat
  UI->>AI: POST /api/ai (transcript + takeaways context)
  AI-->>UI: Grounded answer
  Listener->>Orig: Click "Listen to Original Podcast" / "Open Original Episode"
```

---

## 3. Data & Persisted State Schema (`localStorage`)

```mermaid
erDiagram
  PODCAST ||--o{ EPISODE : contains
  PODCAST ||--o{ REVIEW : receives
  COLLECTION }o--o{ EPISODE : groups
  USER_PROFILE ||--o{ COLLECTION : owns
  USER_PROFILE ||--o{ VOCAB_ITEM : saves

  PODCAST {
    string id PK
    string name
    string host
    string category
    string countryLabel
    string language
    string appleUrl
    string rssUrl
    string websiteUrl
  }
  EPISODE {
    string id PK
    string podId FK
    string title
    number dur
    string originalEpisodeUrl
    string previewAudioUrl
  }
  COLLECTION {
    string id PK
    string name
    string[] items
  }
  REVIEW {
    string who
    number stars
    string text
  }
  USER_PROFILE {
    boolean signedIn
    string userName
    string userEmail
    number streak
    string lastActiveDate
    number defaultSpeed
    boolean smartSkipEnabled
  }
  VOCAB_ITEM {
    string term PK
    boolean saved
  }
```
