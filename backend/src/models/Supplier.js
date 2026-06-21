const mongoose = require('mongoose');

const supplierSchema = new mongoose.Schema({
  nom: { type: String, required: true, trim: true },
  telephone: { type: String, default: '' },
  email: { type: String, default: '' },
  adresse: { type: String, default: '' },
  categories_produits: [{ type: String, enum: ['velo', 'scooter', 'piece', 'accessoire'] }],
  notes: { type: String, default: '' },
  actif: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('Supplier', supplierSchema);
