import os
import requests
import base64
from PIL import Image

HF_API_TOKEN = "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" # from .env

def test_blip():
    print("Testing BLIP with JSON payload...")
    img = Image.new('RGB', (512, 512), color='blue') 
    img.save("dummy_blip.jpg")
    
    with open("dummy_blip.jpg", "rb") as f:
        img_b64 = base64.b64encode(f.read()).decode("utf-8")
        
    payload = {
        "inputs": img_b64
    }
    
    response = requests.post(
        "https://router.huggingface.co/hf-inference/models/Salesforce/blip-image-captioning-large",
        headers={"Authorization": f"Bearer {HF_API_TOKEN}", "Content-Type": "application/json"},
        json=payload
    )
    print("Status:", response.status_code)
    try:
        print("Response:", response.json())
    except Exception as e:
        print("Error decoding JSON:", e, response.text[:200])

test_blip()
