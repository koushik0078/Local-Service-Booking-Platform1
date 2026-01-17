const io = require("socket.io-client");

const socket = io("http://localhost:5000");

// Simulate a user ID (this matches what the booking script typically uses or hardcoded for a test)
// In a real scenario, this ID would come from a successful login response.
// For testing, let's assume we want to spy on a specific user's channel.
// You might need to adjust this ID based on what 'test_bookings.sh' outputs or create a predictable one.
const USER_ID_TO_LISTEN = process.argv[2];

if (!USER_ID_TO_LISTEN) {
    console.error("Please provide a User ID to listen to. Usage: node test_socket.js <USER_ID>");
    process.exit(1);
}

socket.on("connect", () => {
    console.log("Connected to server:", socket.id);
    console.log(`Joining room for User ID: ${USER_ID_TO_LISTEN}`);
    socket.emit("join_room", USER_ID_TO_LISTEN);
});

socket.on("booking_created", (data) => {
    console.log("\n[EVENT: booking_created]");
    console.log("Message:", data.message);
    console.log("Booking Details:", data.booking);
});

socket.on("booking_status_updated", (data) => {
    console.log("\n[EVENT: booking_status_updated]");
    console.log("Message:", data.message);
    console.log("Booking Details:", data.booking);
});

socket.on("disconnect", () => {
    console.log("Disconnected from server");
});

// Keep process alive
setInterval(() => { }, 1000);
