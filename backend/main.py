"""Nagari — FastAPI Main Application Entry Point."""
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import engine, Base, SessionLocal
from models import User, Product, Order, OrderItem, OrderHistory, Notification
from routers import auth, products, orders, notifications, admin, websocket
from seed import seed_database


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup: create tables and seed data. Shutdown: cleanup."""
    # Create all tables
    Base.metadata.create_all(bind=engine)
    print("[DB] Database tables created/verified.")

    # Seed initial data
    db = SessionLocal()
    try:
        seed_database(db)
    finally:
        db.close()

    yield  # Application runs here

    print("[INFO] Shutting down Nagari server...")


app = FastAPI(
    title="Nagari API",
    description="The ancient marketplace, reimagined — Order Processing & Tracking System",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(auth.router)
app.include_router(products.router)
app.include_router(orders.router)
app.include_router(notifications.router)
app.include_router(admin.router)
app.include_router(websocket.router)


@app.get("/", tags=["Root"])
def root():
    return {
        "name": "Nagari API",
        "tagline": "The ancient marketplace, reimagined",
        "version": "1.0.0",
        "docs": "/docs",
    }
