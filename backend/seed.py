"""One-shot script: create tables and seed the database from mock data."""
import sys
import os

# Ensure app package is importable from backend/
sys.path.insert(0, os.path.dirname(__file__))

from app.database import Base, engine, SessionLocal
import app.models  # noqa: F401 – registers ORM models with Base.metadata
from app.services.mock_loader import load_mock_data

if __name__ == "__main__":
    print("Creating tables...")
    Base.metadata.create_all(bind=engine)
    print("Seeding database...")
    db = SessionLocal()
    try:
        load_mock_data(db)
        print("Done. Database seeded successfully.")
    finally:
        db.close()
