import uuid
from pathlib import Path
from typing import Optional


def detect_image_extension(content: bytes) -> Optional[str]:
    """Validate uploaded image type strictly by magic bytes (not file extension)."""
    if content.startswith(b"\xff\xd8\xff"):
        return ".jpg"
    if content.startswith(b"\x89PNG\r\n\x1a\n"):
        return ".png"
    if content.startswith(b"RIFF") and content[8:12] == b"WEBP":
        return ".webp"
    return None


def save_uploaded_image(upload_dir: Path, content: bytes, extension: str) -> str:
    filename = f"{uuid.uuid4().hex}{extension}"
    (upload_dir / filename).write_bytes(content)
    return filename
