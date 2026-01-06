from typing import List

import os

import httpx
from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

load_dotenv()

NEWS_API_KEY = os.getenv("NEWS_API_KEY", "")
NEWS_API_URL = "https://newsapi.org/v2/everything"


class Article(BaseModel):
  title: str
  description: str | None = None
  url: str
  source: str


class SummarizeRequest(BaseModel):
  query: str
  language: str = "en"


class TTSRequest(BaseModel):
  text: str
  language: str = "en"


class SummarizeResponse(BaseModel):
  articles: List[Article]
  summary: str


class ArticleSummarizeRequest(BaseModel):
  title: str
  description: str | None = None
  language: str = "en"


class ArticleSummaryResponse(BaseModel):
  summary: str


app = FastAPI(title="News Summarization API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:5174",
        "http://localhost",  # For production Nginx
        "http://frontend",   # Docker service name
        "http://your-domain.com",  # Your actual domain
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def naive_summarize(text: str, sentences: int = 3) -> str:
  """Very simple summarizer: take first N sentences."""
  parts = [p.strip() for p in text.replace("?", ".").replace("!", ".").split(".") if p.strip()]
  return ". ".join(parts[:sentences]) + ("." if parts else "")


def translate_stub(text: str, language: str) -> str:
  """Placeholder translation – in production, call a real translation API."""
  if language == "en":
    return text
  return f"[{language} translation] {text}"


@app.post("/api/news/summarize", response_model=SummarizeResponse)
async def summarize_news(payload: SummarizeRequest):
  params = {"q": payload.query, "apiKey": NEWS_API_KEY, "language": "en", "pageSize": 10, "sortBy": "publishedAt"}

  async with httpx.AsyncClient(timeout=10) as client:
    r = await client.get(NEWS_API_URL, params=params)
    r.raise_for_status()
    data = r.json()

  articles: List[Article] = []
  text_chunks: List[str] = []

  for raw in data.get("articles", []):
    title = raw.get("title") or ""
    desc = raw.get("description") or ""
    source = (raw.get("source") or {}).get("name") or "Unknown"
    url = raw.get("url") or ""
    articles.append(Article(title=title, description=desc, source=source, url=url))
    text_chunks.append(f"{title}. {desc}")

  combined = " ".join(text_chunks)[:8000]
  base_summary = naive_summarize(combined)
  translated_summary = translate_stub(base_summary, payload.language)

  return SummarizeResponse(articles=articles, summary=translated_summary)


@app.post("/api/news/summarize-article", response_model=ArticleSummaryResponse)
async def summarize_single_article(payload: ArticleSummarizeRequest):
  """Summarize a single article based on its title and description."""
  combined = f"{payload.title}. {payload.description or ''}"
  base_summary = naive_summarize(combined, sentences=2)
  translated_summary = translate_stub(base_summary, payload.language)

  return ArticleSummaryResponse(summary=translated_summary)


@app.post("/api/news/tts")
async def tts(payload: TTSRequest):
  """
  Simple TTS stub – in real deployment, integrate with AWS Polly or another TTS engine.
  For now, return 204 to allow frontend to plug in Web Speech API instead.
  """
  # You can later replace this with bytes from AWS Polly and return as audio/mpeg
  return {"detail": "TTS not yet implemented. Use browser speech synthesis for now."}


@app.get("/health")
async def health():
  return {"status": "ok"}

