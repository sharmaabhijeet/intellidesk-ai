import base64
import logging
from pathlib import Path

from openai import AsyncOpenAI

from app.core.config import settings

logger = logging.getLogger(__name__)

SUPPORTED_IMAGE_TYPES = {
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".webp": "image/webp",
}


async def describe_image(path: Path) -> str:
    """Extract visible content, text, layout and useful details with NVIDIA vision."""
    extension = path.suffix.lower()
    media_type = SUPPORTED_IMAGE_TYPES.get(extension)
    if not media_type:
        raise ValueError("Supported image formats are PNG, JPG, JPEG and WEBP")
    if not settings.NVIDIA_API_KEY:
        raise RuntimeError("NVIDIA_API_KEY is not configured")

    encoded = base64.b64encode(path.read_bytes()).decode("ascii")
    client = AsyncOpenAI(
        base_url=settings.NVIDIA_BASE_URL.rstrip("/"),
        api_key=settings.NVIDIA_API_KEY,
    )
    try:
        response = await client.chat.completions.create(
            model=settings.NVIDIA_CHAT_MODEL,
            messages=[
                {
                    "role": "system",
                    "content": (
                        "You analyze user-provided images for a business knowledge assistant. "
                        "Describe only visible evidence. Transcribe legible text accurately, "
                        "identify objects, people only by visible non-sensitive role/context, "
                        "tables, charts, labels, relationships and important details. "
                        "Do not guess unreadable text or hidden context. Use clear structured prose."
                    ),
                },
                {
                    "role": "user",
                    "content": [
                        {"type": "text", "text": "Describe this image thoroughly so users can ask questions about it later. Include visible text and key details."},
                        {"type": "image_url", "image_url": {"url": f"data:{media_type};base64,{encoded}"}},
                    ],
                },
            ],
            temperature=0.1,
            max_tokens=1400,
        )
        content = response.choices[0].message.content if response.choices else None
        if isinstance(content, list):
            content = "".join(
                part.get("text", "") if isinstance(part, dict) else getattr(part, "text", "")
                for part in content
            )
        description = (content or "").strip()
        if not description:
            raise RuntimeError("NVIDIA vision model returned an empty image description")
        return description
    finally:
        await client.close()
