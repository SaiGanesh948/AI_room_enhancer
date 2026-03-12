import os
from PIL import Image
from huggingface_hub import InferenceClient

HF_API_TOKEN = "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" # from .env

def test_model(model_id, prompt):
    print(f"Testing {model_id} with InferenceClient...")
    client = InferenceClient(model=model_id, token=HF_API_TOKEN)
    
    # Create dummy image
    img = Image.new('RGB', (512, 512), color='blue')
    img.save("dummy_i2i.jpg")
    
    try:
        # The inference client handles payload formatting and task inference automatically
        image = client.image_to_image(prompt=prompt, image="dummy_i2i.jpg", strength=0.8)
        image.save(f"out_hub_{model_id.replace('/', '_')}.jpg")
        print(f"Success with {model_id}!")
    except Exception as e:
        print(f"Error with {model_id}: {e}")

# Try refiner which is designed for i2i
test_model("stabilityai/stable-diffusion-xl-refiner-1.0", "A beautiful red room")
# Try runwayml as fallback
test_model("runwayml/stable-diffusion-v1-5", "A beautiful red room")
# Try SDXL base just in case it's smart enough
test_model("stabilityai/stable-diffusion-xl-base-1.0", "A beautiful red room")
