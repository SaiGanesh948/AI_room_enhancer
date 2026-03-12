import os
from pymongo import MongoClient
from dotenv import load_dotenv

load_dotenv()

uri = os.getenv("MONGODB_URI")
print(f"Testing connection to: {uri.split('@')[-1]}")

try:
    client = MongoClient(uri, serverSelectionTimeoutMS=5000)
    # The ismaster command is cheap and does not require auth.
    client.admin.command('ismaster')
    print("✅ Connection successful!")
    
    db = client.get_default_database()
    print(f"Connected to database: {db.name}")
    
except Exception as e:
    print(f"❌ Connection failed: {e}")
