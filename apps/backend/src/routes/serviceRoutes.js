const express = require('express');
const router = express.Router();
const {
    createService,
    getServices,
    getMyServices,
    updateService,
    deleteService,
} = require('../controllers/serviceController');
const { verifyToken, checkRole } = require('../middleware/authMiddleware');

// Public Route
router.get('/', getServices);

// Protected Routes (Provider only)
router.post('/', verifyToken, checkRole(['provider']), createService);
router.get('/my-services', verifyToken, checkRole(['provider']), getMyServices);
router.put('/:id', verifyToken, checkRole(['provider']), updateService);
router.delete('/:id', verifyToken, checkRole(['provider']), deleteService);

module.exports = router;
