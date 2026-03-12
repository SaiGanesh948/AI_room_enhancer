from huggingface_hub import HfApi
api = HfApi()
models = api.list_models(filter=["image-to-image", "inference-api"], sort="likes", limit=10)
print("Top image-to-image models:")
for m in models:
    print(m.id)
