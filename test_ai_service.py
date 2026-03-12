import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from redesign.ai_service import generate_room_redesign

try:
    generate_room_redesign("dummy.jpg", "A prompt", "Modern", "Some ideas")
except Exception as e:
    print("Exception Raised:", e)
