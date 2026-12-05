"""
database.py
PostgreSQL connection pool and query helpers for Supabase.
"""
import psycopg2
import psycopg2.pool
import psycopg2.extras
import os
import logging
from contextlib import contextmanager
from dotenv import load_dotenv

logger = logging.getLogger(__name__)

if not os.getenv("VERCEL"):
    load_dotenv(os.path.join(os.path.dirname(__file__), '.env'))

# ── Connection pool ───────────────────────────────────────────

DATABASE_URL = os.getenv("DATABASE_URL", "")

_pool = None

def _get_pool():
    global _pool
    if _pool is None:
        if not os.getenv("VERCEL"):
            load_dotenv(os.path.join(os.path.dirname(__file__), '.env'), override=True)
        db_url = os.getenv("DATABASE_URL", "")
        if not db_url:
            raise RuntimeError("DATABASE_URL environment variable is not set")
        
        # Parse the DATABASE_URL into parts to avoid encoding issues with '#' or other chars
        import urllib.parse as up
        up.uses_netloc.append("postgresql")
        url = up.urlparse(db_url)
        
        # ThreadedConnectionPool is thread-safe (SimpleConnectionPool is NOT).
        # Keep serverless pool bounds conservative to avoid exhausting Supabase pooler slots.
        min_conn = 1 if os.getenv("VERCEL") else 2
        max_conn = 5 if os.getenv("VERCEL") else 25
        _pool = psycopg2.pool.ThreadedConnectionPool(
            min_conn, max_conn,
            user=url.username,
            password=up.unquote(url.password) if url.password else None,
            host=url.hostname,
            port=url.port,
            database=url.path[1:],
            sslmode='require',
            connect_timeout=10,
            options='-c statement_timeout=30000',  # 30s query timeout
        )
        logger.info("Database connection pool created (ThreadedConnectionPool, max=25)")
    return _pool


@contextmanager
def get_connection():
    """Yields a psycopg2 connection from the pool; auto-returns on exit.
    Includes connection health-check: stale/broken connections are discarded."""
    pool = _get_pool()
    conn = pool.getconn()
    try:
        # Health-check: verify connection is alive before yielding
        try:
            conn.isolation_level  # Quick check for closed connection
            with conn.cursor() as cur:
                cur.execute("SELECT 1")
        except (psycopg2.OperationalError, psycopg2.InterfaceError):
            logger.warning("Stale DB connection detected, reconnecting...")
            pool.putconn(conn, close=True)
            conn = pool.getconn()
        yield conn
    except Exception:
        # Rollback on any error to prevent transaction leak
        try:
            conn.rollback()
        except Exception:
            pass
        raise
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


def query_with_cache(sql: str, params: list | tuple | None = None, cache_ttl: int = 300) -> list[dict]:
    """Execute SELECT query with caching"""
    from cache_service import cache_get, cache_set
    
    cache_key = f"query:{sql}:{str(params)}"
    cached_result = cache_get(cache_key)
    
    if cached_result is not None:
        return cached_result
    
    result = query(sql, params)
    cache_set(cache_key, result, cache_ttl)
    return result


def query_one_with_cache(sql: str, params: list | tuple | None = None, cache_ttl: int = 300) -> dict | None:
    """Execute SELECT query (single row) with caching"""
    from cache_service import cache_get, cache_set
    
    cache_key = f"query_one:{sql}:{str(params)}"
    cached_result = cache_get(cache_key)
    
    if cached_result is not None:
        return cached_result
    
    result = query_one(sql, params)
    cache_set(cache_key, result, cache_ttl)
    return result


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
        rows = query("SELECT 1 AS ok")
        return bool(rows)
    except Exception as e:
        logger.warning(f"Database connection check failed ({type(e).__name__}): {e}")
        return False

