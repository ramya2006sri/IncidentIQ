import os
from dotenv import load_dotenv
from hindsight_client import Hindsight

load_dotenv()

client = Hindsight(
    base_url=os.getenv("HINDSIGHT_BASE_URL"),
    api_key=os.getenv("HINDSIGHT_API_KEY")
)

bank_id = os.getenv("HINDSIGHT_BANK_ID")

print("Testing Hindsight connection...")

# Store a sample incident
client.retain(
    bank_id=bank_id,
    content=(
        "TEST INCIDENT: Database connection timeout occurred "
        "because the database connection pool was exhausted. "
        "The engineer fixed it by correcting connection handling "
        "and updating the pool configuration."
    ),
    context="IncidentIQ connection test"
)

print("Memory retained successfully!")

# Retrieve the sample incident
result = client.recall(
    bank_id=bank_id,
    query="What caused the database connection timeout?"
)

print("\nRecalled memories:")

for memory in result.results:
    print("-", memory.text)

print("\nHindsight test completed!")

client.close()