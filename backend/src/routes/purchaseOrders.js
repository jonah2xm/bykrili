const express = require('express');
const router = express.Router();
const { getPurchaseOrders, getPurchaseOrder, createPurchaseOrder, receptionnerCommande } = require('../controllers/purchaseOrderController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/', getPurchaseOrders);
router.post('/', createPurchaseOrder);
router.get('/:id', getPurchaseOrder);
router.post('/:id/receptionner', receptionnerCommande);

module.exports = router;
