const mongoose = require('mongoose');

const ligneCommandeSchema = new mongoose.Schema({
  article_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  nom_article: { type: String, required: true },
  quantite_commandee: { type: Number, required: true, min: 1 },
  quantite_recue: { type: Number, default: 0 },
  prix_unitaire: { type: Number, required: true }
}, { _id: false });

const purchaseOrderSchema = new mongoose.Schema({
  numero_bon: { type: String, unique: true },
  fournisseur_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Supplier', required: true },
  date_commande: { type: Date, default: Date.now },
  date_reception: { type: Date, default: null },
  lignes_commande: [ligneCommandeSchema],
  total_commande: { type: Number, default: 0 },
  statut: {
    type: String,
    enum: ['en_attente', 'recu_partiel', 'recu_total', 'annule'],
    default: 'en_attente'
  },
  notes: { type: String, default: '' }
}, { timestamps: true });

purchaseOrderSchema.pre('save', async function(next) {
  if (!this.numero_bon) {
    const count = await mongoose.model('PurchaseOrder').countDocuments();
    const year = new Date().getFullYear();
    this.numero_bon = `BC-${year}-${String(count + 1).padStart(4, '0')}`;
  }
  this.total_commande = this.lignes_commande.reduce(
    (sum, l) => sum + (l.quantite_commandee * l.prix_unitaire), 0
  );
  next();
});

purchaseOrderSchema.index({ statut: 1 });
purchaseOrderSchema.index({ fournisseur_id: 1 });

module.exports = mongoose.model('PurchaseOrder', purchaseOrderSchema);
