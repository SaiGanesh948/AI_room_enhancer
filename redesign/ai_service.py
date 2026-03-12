import uuid
import requests
from pathlib import Path
from django.conf import settings


STABILITY_API_URL = "https://api.stability.ai/v2beta/stable-image/generate/sd3"


def _ensure_output_dir():
    out_dir = Path(settings.MEDIA_ROOT) / "rooms" / "redesigned"
    out_dir.mkdir(parents=True, exist_ok=True)
    return out_dir


def generate_room_redesign(image_path, prompt, style, user_ideas):
    output_dir = _ensure_output_dir()

    # The prompt usually dictates the final result
    full_prompt = f"Redesign this room in {style} style. {user_ideas}. Ultra realistic interior photography, 8k resolution, highly detailed."

    api_key = getattr(settings, "STABILITY_API_KEY", None)

    if not api_key:
        raise Exception(
            "Missing STABILITY_API_KEY. To use the Image-to-Image room enhancer, please sign up at https://platform.stability.ai/ and add STABILITY_API_KEY to your .env file."
        )

    headers = {
        "Authorization": f"Bearer {api_key}",
        "Accept": "image/*",
    }

    # Pass the actual image file to Stability AI for true Image-to-Image
    with open(image_path, "rb") as img_file:
        files = {"image": img_file}
        data = {
            "prompt": full_prompt,
            "mode": "image-to-image",
            "strength": 0.70,  # 0.7 gives a good balance of retaining the room structure while applying the new style
            "model": "sd3-large",
        }

        response = requests.post(
            STABILITY_API_URL, 
            headers=headers, 
            files=files, 
            data=data
        )

    if response.status_code != 200:
        error_msg = response.json().get("errors", response.text) if "application/json" in response.headers.get("Content-Type", "") else response.text
        raise Exception(f"Stability AI Error: {error_msg}")

    filename = f"redesign_{uuid.uuid4().hex}.png"
    output_path = output_dir / filename

    with open(output_path, "wb") as f:
        f.write(response.content)

    relative_path = f"rooms/redesigned/{filename}"

    metadata = {
        "engine": "Stability AI SD3 Image-to-Image",
        "style": style,
        "prompt": full_prompt,
        "strength": 0.70,
    }

    return relative_path, metadata