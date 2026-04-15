#  Nagari — An E-Commerce Application

A full-stack order processing and tracking system with real-time WebSocket updates, admin analytics dashboard, and glassmorphic dark UI.

![Nagari](logo.png)

##  Features

- **JWT Authentication** with role-based routing (admin vs customer)
- **Product Catalog** with category filters and cart management
- **Order Processing** with idempotency protection (no duplicate orders)
- **Order State Machine** — strict transitions with validation
- **Real-time Tracking** via WebSocket — live status bar updates
- **Background Tasks** — Celery auto-progression (confirmed → processing)
- **Notification System** — real-time push via WebSocket + polling
- **Admin Dashboard** — analytics charts, metric cards, order management

##  Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React + Material UI + Axios |
| Backend | FastAPI (Python) |
| Database | PostgreSQL |
| Auth | JWT + bcrypt |
| Real-time | WebSockets (FastAPI native) |
| Background Jobs | Celery + Redis |
| Cache/Queue | Redis |

##  Prerequisites

- **Node.js** >= 18.x
- **Python** >= 3.10
- **PostgreSQL** >= 14
- **Redis** Server running on port 6379

##  Setup

### Database

```sql
CREATE DATABASE nagari_db;
```

### Backend

```bash
cd backend

# Create virtual environment
python -m venv venv
venv\Scripts\activate   # Windows
# source venv/bin/activate  # Mac/Linux

# Install dependencies
pip install -r requirements.txt

# Run the server (tables are auto-created + seeded on first run)
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

### Celery Worker (separate terminal)

```bash
cd backend
venv\Scripts\activate
celery -A tasks.celery_app worker --loglevel=info --pool=solo
```

### Frontend

```bash
cd frontend

# Install dependencies
npm install

# Start dev server
npm run dev
```

##  Default Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@nagari.com | admin@123 |
| Customer | ww@bb.com | walterwhite123 |

##  API Documentation

FastAPI auto-generates interactive API documentation:

- **Swagger UI**: [http://localhost:8000/docs](http://localhost:8000/docs)

##  WebSocket Testing

Connect to WebSocket endpoints for real-time updates:

```
ws://localhost:8000/ws/orders/{order_id}  → Track specific order
ws://localhost:8000/ws/admin              → Admin feed (all orders)
```

##  Project Structure

```
├── backend/
│   ├── main.py            # FastAPI app entry
│   ├── database.py        # SQLAlchemy engine
│   ├── dependencies.py    # Auth dependencies
│   ├── seed.py            # Database seeder
│   ├── models/            # SQLAlchemy ORM models
│   ├── schemas/           # Pydantic schemas
│   ├── routers/           # API endpoints
│   ├── services/          # Business logic
│   └── tasks/             # Celery background tasks
├── frontend/
│   ├── src/
│   │   ├── api/           # Axios API modules
│   │   ├── context/       # React Context providers
│   │   ├── hooks/         # Custom hooks (WebSocket)
│   │   ├── components/    # UI + Layout + Feature components
│   │   ├── pages/         # Auth, Customer, Admin pages
│   │   └── utils/         # Formatters, idempotency
│   └── public/
│       └── logo.png
└── README.md
```
