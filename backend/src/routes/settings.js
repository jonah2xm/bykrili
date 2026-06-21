const express = require('express');
const router = express.Router();
const { getTarifs, upsertTarif } = require('../controllers/settingsController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/tarifs-location', getTarifs);
router.post('/tarifs-location', upsertTarif);

module.exports = router;
