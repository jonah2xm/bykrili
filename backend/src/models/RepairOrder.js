const mongoose = require('mongoose');

const pieceUtiliseeSchema = new mongoose.Schema({
  article_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  nom_article: { type: String, required: true },
  quantite: { type: Number, required: true, min: 1 },
  prix_unitaire: { type: Number, required: true }
}, { _id: false });

const repairOrderSchema = new mongoose.Schema({
  numero_ordre: { type: String, unique: true },
  client_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Client', default: null },
  nom_client_externe: { type: String, default: '' }, // pour clients sans compte
  telephone_client: { type: String, default: '' },
  description_vehicule: { type: String, required: true }, // marque, modèle, couleur
  description_panne: { type: String, required: true },
  statut: {
    type: String,
    enum: ['en_attente', 'en_cours', 'termine', 'annule'],
    default: 'en_attente'
  },
  date_entree: { type: Date, default: Date.now },
  date_sortie: { type: Date, default: null },
  pieces_utilisees: [pieceUtiliseeSchema],
  main_oeuvre_montant: { type: Number, default: 0 },
  total_pieces: { type: Number, default: 0 },
  total_facture: { type: Number, default: 0 },
  paye: { type: Boolean, default: false },
  mode_paiement: { type: String, enum: ['especes', 'carte', ''], default: '' },
  notes: { type: String, default: '' }
}, { timestamps: true });

repairOrderSchema.pre('save', async function(next) {
  if (!this.numero_ordre) {
    const count = await mongoose.model('RepairOrder').countDocuments();
    const year = new Date().getFullYear();
    this.numero_ordre = `REP-${year}-${String(count + 1).padStart(3, '0')}`;
  }
  // Recalculate total
  this.total_pieces = this.pieces_utilisees.reduce((sum, p) => sum + (p.quantite * p.prix_unitaire), 0);
  this.total_facture = this.total_pieces + this.main_oeuvre_montant;
  next();
});

repairOrderSchema.index({ statut: 1 });
repairOrderSchema.index({ date_entree: -1 });

module.exports = mongoose.model('RepairOrder', repairOrderSchema);
