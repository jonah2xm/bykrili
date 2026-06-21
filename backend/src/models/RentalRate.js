const mongoose = require('mongoose');

const rentalRateSchema = new mongoose.Schema({
  categorie: {
    type: String,
    enum: ['velo', 'scooter'],
    required: true,
    unique: true
  },
  tarif_horaire: { type: Number, required: true }, // DZD/heure
  caution_montant: { type: Number, default: 0 }    // DZD caution fixe
}, { timestamps: true });

module.exports = mongoose.model('RentalRate', rentalRateSchema);
