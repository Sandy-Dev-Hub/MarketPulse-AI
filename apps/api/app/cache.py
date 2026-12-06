from __future__ import annotations

import json
import logging
from typing import Any

import redis

from app.config import get_settings

logger = logging.getLogger(__name__)

TTL_QUOTE = 60
TTL_INDICATORS = 300
TTL_RANKINGS = 300
TTL_MARKET_STATUS = 30


class CacheClient:
    """Thin JSON cache over Redis that degrades gracefully when Redis is offline."""

    def __init__(self, client: redis.Redis | None = None) -> None:
        self._client = client

    @classmethod
    def from_settings(cls) -> "CacheClient":
        settings = get_settings()
        try:
            client = redis.from_url(
                settings.redis_url,
                decode_responses=True,
                socket_connect_timeout=0.5,
            )
            client.ping()
            return cls(client)
        except Exception:
            return cls(None)

    def get_json(self, key: str) -> Any | None:
        if self._client is None:
            return None
        try:
            raw = self._client.get(key)
            return json.loads(raw) if raw is not None else None
        except Exception as exc:
            logger.debug("Redis get_json failed for %s: %s", key, exc)
            return None

    def set_json(self, key: str, value: Any, ttl_seconds: int) -> None:
        if self._client is None:
            return
        try:
            self._client.setex(key, ttl_seconds, json.dumps(value))
        except Exception as exc:
            logger.debug("Redis set_json failed for %s: %s", key, exc)
