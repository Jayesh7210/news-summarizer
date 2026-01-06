# News Summarization Web App

Full-stack **News Summarization Web App** built with:

- **Frontend**: React (Vite, TypeScript) + Tailwind CSS
- **Backend**: FastAPI (Python)
- **News Source**: NewsAPI
- **Deployment Targets**: AWS EC2 (backend) + S3/CloudFront (frontend)

The app lets you:

- Search live news by topic/keywords.
- See a real-time list of articles.
- Get an **overall summary** of all fetched articles.
- Get a **per-article summary** via a dedicated button on each card.
- Prepare for **translation** and **text-to-speech (TTS)** integration.

---

## Project Structure

- `frontend/` – React + Vite + Tailwind UI.
- `backend/` – FastAPI app with NewsAPI integration and summarization endpoints.
- `backend-env/` – Python virtual environment for the backend.

---

## Prerequisites

- **Node.js** (v18+ recommended)
- **Python** 3.10+
- A **NewsAPI key** from [`https://newsapi.org`](https://newsapi.org)

---

## Backend Setup (FastAPI)

1. **Create virtual environment** (already created as `backend-env`, run this only if missing):

   ```powershell
   cd "E:\react\New folder (2)"
   py -m venv backend-env
   ```

2. **Install backend dependencies** (if needed):

   ```powershell
   cd "E:\react\New folder (2)\backend"
   ..\backend-env\Scripts\pip install fastapi uvicorn[standard] httpx python-dotenv
   ```

3. **Configure NewsAPI key**:

   Create a `.env` file inside `backend/`:

   ```text
   NEWS_API_KEY=YOUR_NEWSAPI_KEY_HERE
   ```

4. **Run the FastAPI server**:

   ```powershell
   cd "E:\react\New folder (2)\backend"
   ..\backend-env\Scripts\uvicorn main:app --reload --host 0.0.0.0 --port 8000
   ```

5. **Key endpoints**:

   - `POST /api/news/summarize` – fetch & summarize multiple articles.
   - `POST /api/news/summarize-article` – summarize a single article.
   - `POST /api/news/tts` – TTS stub (ready to integrate with AWS Polly).
   - `GET /health` – basic health check.

---

## Frontend Setup (React + Vite + Tailwind)

1. **Install dependencies** (first time only):

   ```powershell
   cd "E:\react\New folder (2)\frontend"
   npm install
   ```

2. **Run the dev server**:

   ```powershell
   npm run dev
   ```

   Vite will start on `http://localhost:5173` or `http://localhost:5174`. Make sure this origin is allowed in the backend CORS config (`backend/main.py`).

3. **Build for production**:

   ```powershell
   npm run build
   ```

   Output will be in `frontend/dist/` (ready to upload to S3 or serve via Nginx).

---

## How to Use the App

1. Start **backend** (FastAPI) and **frontend** (Vite) as described above.
2. Open the frontend URL in your browser.
3. Enter a **topic/keywords** (e.g., “AI in healthcare”, “global markets”) and click **Get News**.
4. View:
   - The **article list** with title, description, and source.
   - The **overall summary** on the right.
5. For any specific article, click its **Summarize** button to update the summary panel with a focused summary of that item.

---

## AWS Deployment Overview

### Backend on EC2

- Create an EC2 instance (Ubuntu or Amazon Linux).
- Install Python, create a virtualenv, and copy the `backend/` code.
- Run Uvicorn or Gunicorn behind **Nginx** as a reverse proxy.
- Expose `/api/` routes on a public domain (configure security groups & Nginx).

### Frontend on S3 + CloudFront

- Build the frontend: `npm run build` in `frontend/`.
- Upload `frontend/dist` contents to an S3 bucket configured for **static website hosting**.
- (Optional) Put a **CloudFront** distribution in front of the S3 bucket for better performance and HTTPS.
- Update the frontend API URLs (in `frontend/src/App.tsx`) to point to your EC2 domain instead of `http://localhost:8000`.

---

## Customization Ideas

- Plug in a real **translation API** (e.g., AWS Translate, Google Cloud Translate).
- Implement real **TTS** via AWS Polly in `/api/news/tts` and stream audio to the frontend.
- Add **user preferences** (default language, topics) and persist them (localStorage or backend DB).
- Add **pagination**, filters (sources, date range), and **saved articles**.


