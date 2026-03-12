import os
from dotenv import load_dotenv

load_dotenv()
print("DEBUG env loading:")
print("Key length:", len(os.environ.get("STABILITY_API_KEY", "")))
print("Key start:", os.environ.get("STABILITY_API_KEY", "")[:5])
