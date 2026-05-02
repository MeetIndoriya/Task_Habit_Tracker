"""
database.py
PostgreSQL connection pool and query helpers for Supabase.
"""
import psycopg2
import psycopg2.pool
import psycopg2.extras
import os
from contextlib import contextmanager
from dotenv import load_dotenv

if not os.getenv("VERCEL"):
    load_dotenv(os.path.join(os.path.dirname(__file__), '.env'))

# ── Connection pool ───────────────────────────────────────────

DATABASE_URL = os.getenv("DATABASE_URL", "")

_pool = None

def _get_pool():
    global _pool
    if _pool is None:
        if not DATABASE_URL:
            raise RuntimeError("DATABASE_URL environment variable is not set")
        
        # Parse the DATABASE_URL into parts to avoid encoding issues with '#' or other chars
        import urllib.parse as up
        up.uses_netloc.append("postgresql")
        url = up.urlparse(DATABASE_URL)
        
        _pool = psycopg2.pool.SimpleConnectionPool(
            1, 10,
            user=url.username,
            password=up.unquote(url.password) if url.password else None,
            host=url.hostname,
            port=url.port,
            database=url.path[1:],
            sslmode='require'
        )
    return _pool


@contextmanager
def get_connection():
    """Yields a psycopg2 connection from the pool; auto-returns on exit."""
    pool = _get_pool()
    conn = pool.getconn()
    try:
        yield conn
    finally:
        pool.putconn(conn)


# ── Query helpers ─────────────────────────────────────────────

def query(sql: str, params: list | tuple | None = None) -> list[dict]:
    """Execute a SELECT query and return all rows as list of dicts."""
    with get_connection() as conn:
        with conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor) as cur:
            cur.execute(sql, params or [])
            if cur.description:
                rows = cur.fetchall()
                conn.commit()
                return [dict(r) for r in rows]
            conn.commit()
            return []


def query_one(sql: str, params: list | tuple | None = None) -> dict | None:
    """Execute a SELECT and return the first row as a dict, or None."""
    rows = query(sql, params)
    return rows[0] if rows else None


def execute(sql: str, params: list | tuple | None = None):
    """Execute an INSERT/UPDATE/DELETE (no result set expected)."""
    with get_connection() as conn:
        with conn.cursor() as cur:
            cur.execute(sql, params or [])
        conn.commit()


def execute_returning(sql: str, params: list | tuple | None = None) -> dict | None:
    """Execute an INSERT ... RETURNING and return the row."""
    with get_connection() as conn:
        with conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor) as cur:
            cur.execute(sql, params or [])
            row = cur.fetchone()
            conn.commit()
            return dict(row) if row else None


# ── Backward-compatible helpers (used by routers) ─────────────

def exec_raw(sql: str, params: list | None = None) -> list[dict]:
    """Executes raw SQL and returns list of dicts. PostgreSQL version."""
    return query(sql, params)


def exec_sp(sp_name: str, params: dict | None = None):
    """
    DEPRECATED — kept for backward compatibility during migration.
    Calls a PostgreSQL function and wraps result in [[rows]] format.
    """
    raise NotImplementedError(
        f"exec_sp('{sp_name}') is no longer supported. "
        "Use query() or execute() with inline SQL instead."
    )


def exec_sp_single(sp_name: str, params: dict | None = None) -> dict | None:
    """DEPRECATED — use query_one() instead."""
    raise NotImplementedError(
        f"exec_sp_single('{sp_name}') is no longer supported. "
        "Use query_one() with inline SQL instead."
    )


def exec_sp_list(sp_name: str, params: dict | None = None) -> list[dict]:
    """DEPRECATED — use query() instead."""
    raise NotImplementedError(
        f"exec_sp_list('{sp_name}') is no longer supported. "
        "Use query() with inline SQL instead."
    )


# ── Health check ──────────────────────────────────────────────

def test_connection() -> bool:
    """Returns True if the database is reachable."""
    try:
        # Safe masking for logging
        if "@" in DATABASE_URL:
            scheme = DATABASE_URL.split(":")[0]
            host_part = DATABASE_URL.split("@")[1]
            print(f"[DB] Testing connection with URL: {scheme}:***@{host_part}")
        else:
            print(f"[DB] Testing connection with URL: {DATABASE_URL or '(not set)'}")
            
        rows = query("SELECT 1 AS ok")
        if rows:
            print("[DB] Connection successful.")
        return bool(rows)
    except Exception as e:
        print(f"[DB] Connection failed: {e}")
        return False

