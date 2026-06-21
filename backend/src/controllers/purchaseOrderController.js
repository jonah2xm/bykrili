const PurchaseOrder = require('../models/PurchaseOrder');
const Product = require('../models/Product');
const StockMovement = require('../models/StockMovement');

const getPurchaseOrders = async (req, res) => {
  try {
    const { statut, fournisseur_id, limit = 50, page = 1 } = req.query;
    const filter = {};
    if (statut) filter.statut = statut;
    if (fournisseur_id) filter.fournisseur_id = fournisseur_id;
    const skip = (Number(page) - 1) * Number(limit);
    const [orders, total] = await Promise.all([
      PurchaseOrder.find(filter).populate('fournisseur_id', 'nom telephone').sort({ date_commande: -1 }).skip(skip).limit(Number(limit)),
      PurchaseOrder.countDocuments(filter)
    ]);
    res.json({ success: true, data: orders, total });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getPurchaseOrder = async (req, res) => {
  try {
    const order = await PurchaseOrder.findById(req.params.id).populate('fournisseur_id', 'nom telephone email');
    if (!order) return res.status(404).json({ success: false, message: 'Bon de commande introuvable' });
    res.json({ success: true, data: order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const createPurchaseOrder = async (req, res) => {
  try {
    const order = await PurchaseOrder.create(req.body);
    res.status(201).json({ success: true, data: order, message: `Bon ${order.numero_bon} créé` });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const receptionnerCommande = async (req, res) => {
  try {
    const { lignes_recues } = req.body; // [{ article_id, quantite_recue }]
    const order = await PurchaseOrder.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Bon de commande introuvable' });
    if (order.statut === 'recu_total') return res.status(400).json({ success: false, message: 'Commande déjà entièrement reçue' });

    for (const reception of lignes_recues) {
      const ligne = order.lignes_commande.find(l => l.article_id.toString() === reception.article_id);
      if (ligne) {
        const qteRecuePrecedente = ligne.quantite_recue;
        const qteSupplémentaire = Math.min(reception.quantite_recue, ligne.quantite_commandee - qteRecuePrecedente);
        ligne.quantite_recue = qteRecuePrecedente + qteSupplémentaire;

        // Update product stock
        const product = await Product.findById(ligne.article_id);
        if (product) {
          const stockAvant = product.quantite_stock;
          product.quantite_stock += qteSupplémentaire;
          await product.save();
          await StockMovement.create({
            article_id: product._id, type: 'entree', quantite: qteSupplémentaire,
            stock_avant: stockAvant, stock_apres: product.quantite_stock,
            motif: `Réception ${order.numero_bon}`, reference_id: order._id, reference_type: 'PurchaseOrder'
          });
        }
      }
    }

    // Update order status
    const toutRecu = order.lignes_commande.every(l => l.quantite_recue >= l.quantite_commandee);
    const partiellementRecu = order.lignes_commande.some(l => l.quantite_recue > 0);
    order.statut = toutRecu ? 'recu_total' : partiellementRecu ? 'recu_partiel' : 'en_attente';
    if (toutRecu) order.date_reception = new Date();

    await order.save();
    res.json({ success: true, data: order, message: toutRecu ? 'Commande entièrement reçue' : 'Réception partielle enregistrée' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getPurchaseOrders, getPurchaseOrder, createPurchaseOrder, receptionnerCommande };
