<<<<<<< HEAD
# RoomAI — AI Interior Design Platform

A full-stack AI-powered room redesign application with a **React** frontend and **Django 4.2 + DRF** API backend.

Upload a room photo, choose an interior style, describe your vision, and get an AI-generated redesigned room instantly. All redesigns, prompts, and feedback are stored in the database.

---

## Features

| Feature | Description |
|---------|-------------|
| **AI Room Redesign** | Upload a photo → select a style → get a photorealistic AI redesign via Stability AI |
| **30+ Design Styles** | Modern, Minimalist, Luxury, Scandinavian, Traditional |
| **Live Preview** | Instant image preview before submitting |
| **Dashboard** | Stats (total designs, completed, real avg rating), recent redesigns grid, feedback timeline |
| **Feedback System** | Rate and comment on each redesign with full history |
| **Auth** | User registration, login, logout with session-based auth |
| **Responsive** | Fully responsive Dopamine Swiss Bento design — works on desktop, tablet, and mobile |

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18, React Router 6, Vite |
| **Styling** | Vanilla CSS — Dopamine Swiss Bento design system (custom properties, Bento grids, Inter font) |
| **Backend** | Python, Django 4.2, Django REST Framework |
| **Database** | SQLite (dev) — ready for PostgreSQL/MongoDB in production |
| **AI Engine** | Stability AI SD3 (Image-to-Image) |
| **Auth** | Django sessions + CSRF tokens (cookie-based) |

---

## Project Structure

```
room design django project/
├── frontend/                  # React SPA (Vite)
│   ├── src/
│   │   ├── components/        # Navbar, Footer, Toast
│   │   ├── pages/             # Landing, Login, Register, Dashboard, Upload, Detail
│   │   ├── api.js             # API client (fetch + CSRF)
│   │   ├── App.jsx            # Router + Auth/Toast contexts
│   │   ├── main.jsx           # Entry point
│   │   └── index.css          # Dopamine Swiss Bento design system
│   ├── index.html
│   ├── vite.config.js         # Proxy to Django API in dev
│   └── package.json
├── config/                    # Django project config
│   ├── settings.py
│   ├── urls.py                # API routes + legacy template routes
│   └── api_views.py           # All DRF API views & serializers
├── accounts/                  # User model, auth forms, template views
├── redesign/                  # Room upload, AI service, result models
├── dashboard/                 # Dashboard template view
├── templates/                 # Legacy Django templates (still functional)
├── static/                    # Static assets
├── media/                     # Uploaded & generated images
├── requirements.txt
└── manage.py
```

---

## Setup

### Prerequisites

- Python 3.10+
- Node.js 18+
- npm or pnpm

### 1. Backend Setup

```bash
cd "room design django project"

# Create and activate virtual environment
python -m venv .venv
.venv\Scripts\activate        # Windows
# source .venv/bin/activate   # macOS/Linux

# Install Python dependencies
pip install -r requirements.txt

# Configure .env
copy NUL .env                 # Windows
```

**`.env` contents:**

```ini
DJANGO_SECRET_KEY=change-me-to-a-long-random-value
DJANGO_DEBUG=True
DJANGO_ALLOWED_HOSTS=127.0.0.1,localhost

# Required for AI redesign to work:
STABILITY_API_KEY=your-stability-ai-api-key
```

```bash
# Apply migrations
python manage.py makemigrations
python manage.py migrate

# Create admin user (optional)
python manage.py createsuperuser

# Start Django API server
python manage.py runserver
```

### 2. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start Vite dev server (proxies API calls to Django at :8000)
npm run dev
```

Open **http://localhost:3000** to use the React app.

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/auth/user/` | Get current user (or 401) |
| `POST` | `/api/auth/login/` | Login with username + password |
| `POST` | `/api/auth/register/` | Register new user |
| `POST` | `/api/auth/logout/` | Logout |
| `GET` | `/api/dashboard/` | Dashboard stats + recent data |
| `POST` | `/api/redesign/upload/` | Upload room image + create redesign |
| `GET` | `/api/redesign/result/<pk>/` | Get redesign result detail |
| `POST` | `/api/redesign/result/<pk>/feedback/` | Submit feedback |

---

## AI Integration

The AI service (`redesign/ai_service.py`) uses **Stability AI SD3 Image-to-Image**:

1. User uploads a room photo
2. A prompt is constructed from the selected style + custom ideas
3. The image is sent to Stability AI for transformation
4. The redesigned image is saved and displayed

To enable AI generation, add your `STABILITY_API_KEY` to `.env`. Get one at [platform.stability.ai](https://platform.stability.ai/).

---

## Design Philosophy

The UI follows the **Dopamine Swiss Bento** design paradigm:

- **Swiss** — Grid discipline, generous white space, Inter typography, information hierarchy
- **Bento** — Modular, composable card-based layouts (`.bento-card`, `.bento-grid`)
- **Dopamine** — Micro-animations, gradient accents, hover effects, reward feedback loops

All styling uses CSS custom properties in `frontend/src/index.css` — no utility framework required.

---

## License

MIT
=======
# AI_room_enhancer
>>>>>>> c91169817f289cbddb9f11b8df5d1c93b72e4486
