import os
import requests
from PIL import Image

HF_API_TOKEN = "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"

def test_caption():
    img = Image.new('RGB', (512, 512), color='blue') 
    img.save("dummy.jpg")
    
    with open("dummy.jpg", "rb") as f:
        data = f.read()
        
    API_URL = "https://api-inference.huggingface.co/models/Salesforce/blip-image-captioning-large"
    headers = {"Authorization": f"Bearer {HF_API_TOKEN}"}
    
    response = requests.post(API_URL, headers=headers, data=data)
    print("Status:", response.status_code)
    try:
        print("Json:", response.json())
    except:
        print("Text:", response.text)

test_caption()
