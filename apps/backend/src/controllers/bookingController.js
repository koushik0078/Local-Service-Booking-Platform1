const db = require('../config/db');
const { getIO } = require('../config/socket');

// Create a new booking
const createBooking = async (req, res) => {
    const { service_id, booking_date } = req.body;
    const customer_id = req.user.id;

    try {
        // Validate service exists
        const service = await db.query('SELECT * FROM services WHERE id = $1', [service_id]);
        if (service.rows.length === 0) {
            return res.status(404).json({ message: 'Service not found' });
        }

        const provider_id = service.rows[0].provider_id;

        // Prevent provider from booking their own service
        if (provider_id === customer_id) {
            return res.status(400).json({ message: 'You cannot book your own service' });
        }

        const result = await db.query(
            'INSERT INTO bookings (customer_id, service_id, provider_id, booking_date, status) VALUES ($1, $2, $3, $4, $5) RETURNING *',
            [customer_id, service_id, provider_id, booking_date, 'pending']
        );

        // Notify Provider
        const io = getIO();
        io.to(`user_${provider_id}`).emit('booking_created', {
            message: 'You have a new booking request!',
            booking: result.rows[0]
        });

        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
};

// Get bookings for the logged-in user
const getBookings = async (req, res) => {
    const user_id = req.user.id;
    const role = req.user.role;

    try {
        let queryText = '';
        if (role === 'customer') {
            queryText = `
                SELECT b.*, s.title as service_title, u.name as provider_name 
                FROM bookings b
                JOIN services s ON b.service_id = s.id
                JOIN users u ON b.provider_id = u.id
                WHERE b.customer_id = $1
                ORDER BY b.booking_date DESC
            `;
        } else if (role === 'provider') {
            queryText = `
                SELECT b.*, s.title as service_title, u.name as customer_name
                FROM bookings b
                JOIN services s ON b.service_id = s.id
                JOIN users u ON b.customer_id = u.id
                WHERE b.provider_id = $1
                ORDER BY b.booking_date DESC
            `;
        } else {
            // Admin could see all, but sticking to basic roles for now
            return res.status(403).json({ message: 'Access denied' });
        }

        const result = await db.query(queryText, [user_id]);
        res.json(result.rows);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
};

// Update booking status
const updateBookingStatus = async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    const user_id = req.user.id;
    const role = req.user.role;

    try {
        const booking = await db.query('SELECT * FROM bookings WHERE id = $1', [id]);
        if (booking.rows.length === 0) {
            return res.status(404).json({ message: 'Booking not found' });
        }

        const currentBooking = booking.rows[0];

        // Authorization Logic
        if (role === 'provider') {
            if (currentBooking.provider_id !== user_id) {
                return res.status(403).json({ message: 'Not authorized' });
            }
            if (!['confirmed', 'completed', 'cancelled'].includes(status)) {
                return res.status(400).json({ message: 'Invalid status update for provider' });
            }
        } else if (role === 'customer') {
            if (currentBooking.customer_id !== user_id) {
                return res.status(403).json({ message: 'Not authorized' });
            }
            if (status !== 'cancelled') {
                return res.status(400).json({ message: 'Customers can only cancel bookings' });
            }
        } else {
            return res.status(403).json({ message: 'Access denied' });
        }

        const result = await db.query(
            'UPDATE bookings SET status = $1 WHERE id = $2 RETURNING *',
            [status, id]
        );

        // Notify Customer
        const io = getIO();
        io.to(`user_${currentBooking.customer_id}`).emit('booking_status_updated', {
            message: `Your booking status has been updated to ${status}`,
            booking: result.rows[0]
        });

        res.json(result.rows[0]);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
};

module.exports = {
    createBooking,
    getBookings,
    updateBookingStatus,
};
