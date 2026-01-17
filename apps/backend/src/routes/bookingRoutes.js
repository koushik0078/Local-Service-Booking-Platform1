const express = require('express');
const router = express.Router();
const {
    createBooking,
    getBookings,
    updateBookingStatus,
} = require('../controllers/bookingController');
const { verifyToken, checkRole } = require('../middleware/authMiddleware');

// Create Booking (Customer only)
router.post('/', verifyToken, checkRole(['customer']), createBooking);

// Get Bookings (Customer & Provider)
router.get('/', verifyToken, getBookings);

// Update Status (Customer & Provider)
router.put('/:id/status', verifyToken, updateBookingStatus);

module.exports = router;
