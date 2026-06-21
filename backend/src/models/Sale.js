const mongoose = require('mongoose');

const ligneVenteSchema = new mongoose.Schema({
  article_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  nom_article: { type: String, required: true },
  quantite: { type: Number, required: true, min: 1 },
  prix_unitaire: { type: Number, required: true },
  remise_pct: { type: Number, default: 0, min: 0, max: 100 },
  sous_total: { type: Number, required: true }
}, { _id: false });

const saleSchema = new mongoose.Schema({
  numero_vente: { type: String, unique: true },
  date: { type: Date, default: Date.now },
  client_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Client', default: null },
  lignes_vente: [ligneVenteSchema],
  sous_total: { type: Number, required: true },
  remise_globale_pct: { type: Number, default: 0 },
  remise_globale_montant: { type: Number, default: 0 },
  total_final: { type: Number, required: true },
  mode_paiement: { type: String, enum: ['especes', 'carte'], required: true },
  montant_recu: { type: Number, default: 0 },
  rendu_monnaie: { type: Number, default: 0 },
  annulee: { type: Boolean, default: false },
  motif_annulation: { type: String, default: '' }
}, { timestamps: true });

saleSchema.pre('save', async function(next) {
  if (!this.numero_vente) {
    const count = await mongoose.model('Sale').countDocuments();
    const year = new Date().getFullYear();
    this.numero_vente = `VTE-${year}-${String(count + 1).padStart(4, '0')}`;
  }
  next();
});

saleSchema.index({ date: -1 });
saleSchema.index({ annulee: 1 });

module.exports = mongoose.model('Sale', saleSchema);
