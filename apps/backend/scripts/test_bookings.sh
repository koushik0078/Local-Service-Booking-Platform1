#!/bin/bash

BASE_URL="http://localhost:5000/api"

echo "1. Setup: Registering Provider & Customer..."
SUFFIX=$(date +%s)
PROV_EMAIL="provider_$SUFFIX@example.com"
CUST_EMAIL="customer_$SUFFIX@example.com"

# Register Provider
PROV_RES=$(curl -s -X POST -H "Content-Type: application/json" -d "{\"name\":\"Booking Provider\",\"email\":\"$PROV_EMAIL\",\"password\":\"password123\",\"role\":\"provider\"}" $BASE_URL/auth/register)
PROV_TOKEN=$(echo $PROV_RES | grep -o '"token":"[^"]*' | grep -o '[^"]*$' )

# Register Customer
CUST_RES=$(curl -s -X POST -H "Content-Type: application/json" -d "{\"name\":\"Booking Customer\",\"email\":\"$CUST_EMAIL\",\"password\":\"password123\",\"role\":\"customer\"}" $BASE_URL/auth/register)
CUST_TOKEN=$(echo $CUST_RES | grep -o '"token":"[^"]*' | grep -o '[^"]*$' )

if [ -z "$PROV_TOKEN" ] || [ -z "$CUST_TOKEN" ]; then
    echo "Error: Token generation failed."
    exit 1
fi

echo -e "\n2. Provider Creating Service..."
SERVICE_RES=$(curl -s -X POST -H "Content-Type: application/json" -H "Authorization: Bearer $PROV_TOKEN" \
    -d '{"title": "Plumbing", "description": "Fix leaks", "category": "Plumbing", "price": 100.00}' \
    $BASE_URL/services)
SERVICE_ID=$(echo $SERVICE_RES | grep -o '"id":"[^"]*' | grep -o '[^"]*$' )
echo "Service ID: $SERVICE_ID"

if [ -z "$SERVICE_ID" ]; then
    echo "Error: Service creation failed."
    exit 1
fi

echo -e "\n3. Customer Booking Service..."
BOOKING_DATE="2024-12-25T10:00:00.000Z"
BOOKING_RES=$(curl -s -X POST -H "Content-Type: application/json" -H "Authorization: Bearer $CUST_TOKEN" \
    -d "{\"service_id\": \"$SERVICE_ID\", \"booking_date\": \"$BOOKING_DATE\"}" \
    $BASE_URL/bookings)
echo "Booking Response: $BOOKING_RES"
BOOKING_ID=$(echo $BOOKING_RES | grep -o '"id":"[^"]*' | grep -o '[^"]*$' )
echo "Booking ID: $BOOKING_ID"

echo -e "\n4. Provider Listing Bookings..."
curl -s -H "Authorization: Bearer $PROV_TOKEN" $BASE_URL/bookings
echo ""

if [ ! -z "$BOOKING_ID" ]; then
    echo -e "\n5. Provider Accepting Booking..."
    curl -s -X PUT -H "Content-Type: application/json" -H "Authorization: Bearer $PROV_TOKEN" \
        -d '{"status": "confirmed"}' \
        $BASE_URL/bookings/$BOOKING_ID/status
    echo ""

    echo -e "\n6. Customer Checking Booking Status..."
    curl -s -H "Authorization: Bearer $CUST_TOKEN" $BASE_URL/bookings
    echo ""
fi

echo "Booking flow verification complete."
