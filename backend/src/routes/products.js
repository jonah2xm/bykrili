const express = require('express');
const router = express.Router();
const { getProducts, getLouables, getProduct, createProduct, updateProduct, archiveProduct, ajusterStock, getAlertes, getValorisation } = require('../controllers/productController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/alertes', getAlertes);
router.get('/louables', getLouables);
router.get('/valorisation', getValorisation);
router.get('/', getProducts);
router.post('/', createProduct);
router.get('/:id', getProduct);
router.put('/:id', updateProduct);
router.delete('/:id', archiveProduct);
router.post('/:id/ajustement-stock', ajusterStock);

module.exports = router;
