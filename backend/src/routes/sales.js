const express = require('express');
const router = express.Router();
const { createSale, getSales, getSale, annulerVente } = require('../controllers/saleController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/', getSales);
router.post('/', createSale);
router.get('/:id', getSale);
router.post('/:id/annuler', annulerVente);

module.exports = router;
