#!/bin/bash

BASE_URL="http://localhost:5000/api"
AUTH_URL="$BASE_URL/auth"
SERVICE_URL="$BASE_URL/services"

echo "1. Registering Provider..."
EMAIL="provider_$(date +%s)@example.com"
RESPONSE=$(curl -s -X POST -H "Content-Type: application/json" -d "{\"name\":\"Test Provider\",\"email\":\"$EMAIL\",\"password\":\"password123\",\"role\":\"provider\"}" $AUTH_URL/register)
TOKEN=$(echo $RESPONSE | grep -o '"token":"[^"]*' | grep -o '[^"]*$' )

if [ -z "$TOKEN" ]; then
    echo "Error: Registration failed, no token received."
    echo "Response: $RESPONSE"
    exit 1
else
    echo "Provider registered. Token received."
fi

echo -e "\n2. Creating Service..."
SERVICE_RES=$(curl -s -X POST -H "Content-Type: application/json" -H "Authorization: Bearer $TOKEN" \
    -d '{
        "title": "House Cleaning",
        "description": "Standard house cleaning service",
        "category": "Cleaning",
        "price": 50.00
    }' \
    $SERVICE_URL)
echo "Create Response: $SERVICE_RES"
SERVICE_ID=$(echo $SERVICE_RES | grep -o '"id":"[^"]*' | grep -o '[^"]*$' )
echo "Service ID: $SERVICE_ID"

echo -e "\n3. Listing All Services (Public)..."
curl -s $SERVICE_URL
echo ""

echo -e "\n4. Listing My Services (Provider)..."
curl -s -H "Authorization: Bearer $TOKEN" $SERVICE_URL/my-services
echo ""

if [ ! -z "$SERVICE_ID" ]; then
    echo -e "\n5. Updating Service..."
    curl -s -X PUT -H "Content-Type: application/json" -H "Authorization: Bearer $TOKEN" \
        -d '{
            "title": "Deep House Cleaning",
            "description": "Deep cleaning service including windows",
            "category": "Cleaning",
            "price": 80.00
        }' \
        $SERVICE_URL/$SERVICE_ID
    echo ""

    echo -e "\n6. Deleting Service..."
    curl -s -X DELETE -H "Authorization: Bearer $TOKEN" $SERVICE_URL/$SERVICE_ID
    echo ""
fi

echo "Service flow verification complete."
