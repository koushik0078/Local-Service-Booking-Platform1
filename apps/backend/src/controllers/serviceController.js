const db = require('../config/db');

// Create a new service
const createService = async (req, res) => {
    const { title, description, category, price } = req.body;
    const provider_id = req.user.id;

    try {
        const result = await db.query(
            'INSERT INTO services (provider_id, title, description, category, price) VALUES ($1, $2, $3, $4, $5) RETURNING *',
            [provider_id, title, description, category, price]
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
};

// Get all services (Public)
const getServices = async (req, res) => {
    try {
        // Basic implementation, can add filtering by category later
        const result = await db.query('SELECT * FROM services ORDER BY created_at DESC');
        res.json(result.rows);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
};

// Get services for logged-in provider
const getMyServices = async (req, res) => {
    const provider_id = req.user.id;
    try {
        const result = await db.query('SELECT * FROM services WHERE provider_id = $1 ORDER BY created_at DESC', [provider_id]);
        res.json(result.rows);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
};

// Update a service
const updateService = async (req, res) => {
    const { id } = req.params;
    const { title, description, category, price } = req.body;
    const provider_id = req.user.id;

    try {
        // Check ownership
        const service = await db.query('SELECT * FROM services WHERE id = $1', [id]);
        if (service.rows.length === 0) {
            return res.status(404).json({ message: 'Service not found' });
        }
        if (service.rows[0].provider_id !== provider_id) {
            return res.status(403).json({ message: 'Not authorized to update this service' });
        }

        const result = await db.query(
            'UPDATE services SET title = $1, description = $2, category = $3, price = $4 WHERE id = $5 RETURNING *',
            [title, description, category, price, id]
        );

        res.json(result.rows[0]);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
};

// Delete a service
const deleteService = async (req, res) => {
    const { id } = req.params;
    const provider_id = req.user.id;

    try {
        // Check ownership
        const service = await db.query('SELECT * FROM services WHERE id = $1', [id]);
        if (service.rows.length === 0) {
            return res.status(404).json({ message: 'Service not found' });
        }
        if (service.rows[0].provider_id !== provider_id) {
            return res.status(403).json({ message: 'Not authorized to delete this service' });
        }

        await db.query('DELETE FROM services WHERE id = $1', [id]);
        res.json({ message: 'Service deleted' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
};

module.exports = {
    createService,
    getServices,
    getMyServices,
    updateService,
    deleteService,
};
