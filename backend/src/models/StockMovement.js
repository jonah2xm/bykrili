const mongoose = require('mongoose');

const stockMovementSchema = new mongoose.Schema({
  article_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  type: {
    type: String,
    enum: ['entree', 'sortie', 'ajustement', 'vente', 'reparation'],
    required: true
  },
  quantite: { type: Number, required: true },
  stock_avant: { type: Number, required: true },
  stock_apres: { type: Number, required: true },
  motif: { type: String, default: '' },
  reference_id: { type: mongoose.Schema.Types.ObjectId, default: null }, // vente_id ou repair_id
  reference_type: { type: String, default: '' }
}, { timestamps: true });

module.exports = mongoose.model('StockMovement', stockMovementSchema);
