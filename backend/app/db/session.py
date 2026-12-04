import os

from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

load_dotenv()


def _normalize_database_url(url: str) -> str:
  # Neon/Render entregam "postgres://" ou "postgresql://"; o driver usado é o psycopg 3.
  for prefix in ("postgres://", "postgresql://"):
    if url.startswith(prefix):
      url = "postgresql+psycopg://" + url[len(prefix):]
      break
  # Neon exige TLS.
  if "neon.tech" in url and "sslmode=" not in url:
    url += ("&" if "?" in url else "?") + "sslmode=require"
  return url


DATABASE_URL = _normalize_database_url(os.environ["DATABASE_URL"])

engine = create_engine(
  DATABASE_URL,
  pool_pre_ping=True,   # o compute do Neon suspende por inatividade: valida a conexão antes de usar
  pool_recycle=300,     # descarta conexões ociosas antes de o Neon derrubá-las
  # Endpoint "-pooler" do Neon usa PgBouncer (modo transação): sem prepared statements no servidor.
  connect_args={"prepare_threshold": None},
)

SessionLocal = sessionmaker(
  bind=engine,
  autoflush=False,
  autocommit=False
)

def get_db():
  db = SessionLocal()

  try:
    yield db

  finally:
    db.close()
