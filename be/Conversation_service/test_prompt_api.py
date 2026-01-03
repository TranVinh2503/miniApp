import requests

# Test GET prompt (no auth needed now)
url = "http://localhost:8000/api/v1/chat/logo/promptSettings"

response = requests.get(url)
print(f"GET Status: {response.status_code}")
print(f"Response: {response.json()}")

# Test POST update prompt
update_url = "http://localhost:8000/api/v1/chat/logo/promptSettings"
new_prompt = "This is a test prompt update."
update_data = {"new_prompt": new_prompt}

response = requests.post(update_url, json=update_data)
print(f"POST Status: {response.status_code}")
print(f"Response: {response.json()}")

# Test GET again to verify update
response = requests.get(url)
print(f"GET After Update Status: {response.status_code}")
print(f"Updated Prompt: {response.json()}")
