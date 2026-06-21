const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  nom: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  categorie: {
    type: String,
    enum: ['velo', 'scooter', 'piece', 'accessoire'],
    required: true
  },
  prix_vente: { type: Number, required: true, min: 0 },
  prix_achat: { type: Number, required: true, min: 0 },
  quantite_stock: { type: Number, default: 0, min: 0 },
  seuil_alerte: { type: Number, default: 5, min: 0 },
  est_louable: { type: Boolean, default: false },
  etat_location: {
    type: String,
    enum: ['disponible', 'en_location', 'endommage', 'en_reparation'],
    default: 'disponible'
  },
  fournisseur_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Supplier', default: null },
  code_barre: { type: String, default: '' },
  actif: { type: Boolean, default: true }
}, { timestamps: true });

productSchema.index({ nom: 'text', code_barre: 'text' });
productSchema.index({ categorie: 1 });
productSchema.index({ est_louable: 1 });

module.exports = mongoose.model('Product', productSchema);
