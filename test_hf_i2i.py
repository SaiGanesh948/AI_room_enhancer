import os
import requests
from PIL import Image
import base64
import json

HF_API_TOKEN = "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" # from .env

def test_model(model_id, prompt):
    API_URL = f"https://router.huggingface.co/hf-inference/models/{model_id}"
    
    with open("dummy_i2i.jpg", "rb") as f:
        img_data = f.read()
    
    b64_img = base64.b64encode(img_data).decode("utf-8")
    
    payload = {
        "inputs": b64_img,
        "parameters": {
            "prompt": prompt,
            "strength": 0.8
        }
    }
    
    headers = {
        "Authorization": f"Bearer {HF_API_TOKEN}",
        "Content-Type": "application/json"
    }
    
    print(f"Testing {model_id}...")
    r = requests.post(API_URL, headers=headers, json=payload)
    print("Status:", r.status_code)
    if r.status_code == 200:
        print("Success! Output has bytes:", len(r.content))
        with open(f"out_{model_id.replace('/', '_')}.jpg", "wb") as f:
            f.write(r.content)
    else:
        print("Error content:", r.text[:200])

test_model("stabilityai/stable-diffusion-xl-refiner-1.0", "A beautiful red room")
test_model("timbrooks/instruct-pix2pix", "make the room red")
