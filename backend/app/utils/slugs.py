import re
import uuid


def slugify(value: str, fallback_prefix: str = "dish") -> str:
    cleaned = re.sub(r"[^a-z0-9]+", "-", value.lower().strip()).strip("-")
    return cleaned or f"{fallback_prefix}-{uuid.uuid4().hex[:6]}"
