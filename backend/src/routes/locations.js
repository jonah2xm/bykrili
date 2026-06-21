const express = require('express');
const router = express.Router();
const { demarrerLocation, cloturerLocation, getLocations, getLocationsActives, getLocation } = require('../controllers/locationController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/actives', getLocationsActives);
router.get('/', getLocations);
router.post('/demarrer', demarrerLocation);
router.get('/:id', getLocation);
router.post('/:id/cloturer', cloturerLocation);

module.exports = router;
