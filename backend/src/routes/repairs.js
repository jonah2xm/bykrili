const express = require('express');
const router = express.Router();
const { getRepairs, getRepair, createRepair, updateRepair, updateStatut } = require('../controllers/repairController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/', getRepairs);
router.post('/', createRepair);
router.get('/:id', getRepair);
router.put('/:id', updateRepair);
router.patch('/:id/statut', updateStatut);

module.exports = router;
