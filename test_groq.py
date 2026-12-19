import os
from dotenv import load_dotenv
from groq import Groq

load_dotenv()

api_key = os.getenv("GROQ_API_KEY")

if not api_key:
    raise ValueError("GROQ_API_KEY not found in .env")

client = Groq(api_key=api_key)

print("Connecting to Groq AI...")

response = client.chat.completions.create(
    model=os.getenv("GROQ_MODEL", "openai/gpt-oss-120b"),
    messages=[
        {
            "role": "system",
            "content": "You are IncidentIQ, an AI production incident investigator."
        },
        {
            "role": "user",
            "content": "Explain in simple terms why a database connection pool can become exhausted."
        }
    ]
)

print("\nGroq AI response:\n")
print(response.choices[0].message.content)

print("\nGroq connection successful!")