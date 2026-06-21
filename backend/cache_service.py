"""
cache_service.py
Performance optimization: Simple TTL-based in-memory cache for database queries
Helps reduce database load and improve response times
"""

import time
from typing import Any, Callable, Dict, Optional
from functools import wraps
import logging

logger = logging.getLogger(__name__)

class CacheManager:
    """Simple TTL cache for database queries and API responses"""
    
    def __init__(self):
        self._cache: Dict[str, Dict[str, Any]] = {}
        self._stats = {"hits": 0, "misses": 0}
    
    def get(self, key: str) -> Optional[Any]:
        """Get cached value if not expired"""
        if key in self._cache:
            entry = self._cache[key]
            if time.time() < entry["expires"]:
                self._stats["hits"] += 1
                return entry["value"]
            else:
                del self._cache[key]
                self._stats["misses"] += 1
        else:
            self._stats["misses"] += 1
        return None
    
    def set(self, key: str, value: Any, ttl: int = 300):
        """Set cache value with TTL (default 5 minutes)"""
        self._cache[key] = {
            "value": value,
            "expires": time.time() + ttl,
            "created": time.time()
        }
    
    def delete(self, key: str):
        """Delete specific cache entry"""
        if key in self._cache:
            del self._cache[key]
    
    def invalidate(self, pattern: str = None):
        """Clear cache entries matching pattern or all if pattern is None"""
        if pattern is None:
            self._cache.clear()
            logger.info("Cache cleared (all entries)")
        else:
            keys_to_delete = [k for k in self._cache.keys() if pattern in k]
            for key in keys_to_delete:
                del self._cache[key]
            logger.info(f"Cache cleared ({len(keys_to_delete)} entries matching '{pattern}')")
    
    def cached(self, ttl: int = 300):
        """Decorator for caching function results"""
        def decorator(func: Callable):
            @wraps(func)
            def wrapper(*args, **kwargs):
                # Create cache key from function name and arguments
                cache_key = f"{func.__name__}:{str(args)}:{str(kwargs)}"
                result = self.get(cache_key)
                
                if result is None:
                    result = func(*args, **kwargs)
                    self.set(cache_key, result, ttl)
                
                return result
            return wrapper
        return decorator
    
    def get_stats(self) -> Dict[str, Any]:
        """Get cache statistics"""
        total = self._stats["hits"] + self._stats["misses"]
        hit_rate = (self._stats["hits"] / total * 100) if total > 0 else 0
        return {
            "hits": self._stats["hits"],
            "misses": self._stats["misses"],
            "total": total,
            "hit_rate": f"{hit_rate:.1f}%",
            "entries": len(self._cache)
        }
    
    def clear_expired(self):
        """Remove expired entries"""
        current_time = time.time()
        expired_keys = [
            k for k, v in self._cache.items() 
            if current_time >= v["expires"]
        ]
        for key in expired_keys:
            del self._cache[key]
        return len(expired_keys)


# Global cache instance
_cache = CacheManager()

# Public API
def cache_get(key: str) -> Optional[Any]:
    """Get value from cache"""
    return _cache.get(key)

def cache_set(key: str, value: Any, ttl: int = 300):
    """Set value in cache"""
    _cache.set(key, value, ttl)

def cache_delete(key: str):
    """Delete value from cache"""
    _cache.delete(key)

def cache_invalidate(pattern: str = None):
    """Invalidate cache entries"""
    _cache.invalidate(pattern)

def cache_stats():
    """Get cache statistics"""
    return _cache.get_stats()

def cached(ttl: int = 300):
    """Decorator for caching function results"""
    return _cache.cached(ttl)

def cache_clear_expired():
    """Clean up expired entries"""
    return _cache.clear_expired()
