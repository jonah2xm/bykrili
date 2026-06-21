const mongoose = require('mongoose');

const locationSessionSchema = new mongoose.Schema({
  engin_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  client_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Client', required: true },
  heure_debut: { type: Date, required: true, default: Date.now },
  heure_fin: { type: Date, default: null },
  tarif_horaire: { type: Number, required: true },
  caution_montant: { type: Number, default: 0 },
  caution_rendue: { type: Boolean, default: false },
  duree_minutes: { type: Number, default: 0 },
  duree_facturee_minutes: { type: Number, default: 0 }, // arrondi par tranches 30 min
  montant_total: { type: Number, default: 0 },
  statut: {
    type: String,
    enum: ['en_cours', 'cloture'],
    default: 'en_cours'
  },
  mode_paiement: {
    type: String,
    enum: ['especes', 'carte'],
    default: 'especes'
  },
  paye: { type: Boolean, default: false },
  notes: { type: String, default: '' }
}, { timestamps: true });

locationSessionSchema.index({ statut: 1 });
locationSessionSchema.index({ client_id: 1 });
locationSessionSchema.index({ engin_id: 1 });

module.exports = mongoose.model('LocationSession', locationSessionSchema);
