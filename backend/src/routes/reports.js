const express = require('express');
const router = express.Router();
const { getDashboard, getVentesJournalieres, getRapportMensuel, getTopProduits, getRapportLocations } = require('../controllers/reportController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/dashboard', getDashboard);
router.get('/ventes-journalieres', getVentesJournalieres);
router.get('/mensuel', getRapportMensuel);
router.get('/top-produits', getTopProduits);
router.get('/locations', getRapportLocations);

module.exports = router;
