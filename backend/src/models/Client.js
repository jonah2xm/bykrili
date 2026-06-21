const mongoose = require('mongoose');

const clientSchema = new mongoose.Schema({
  nom: { type: String, required: true, trim: true },
  prenom: { type: String, required: true, trim: true },
  numero_cin_passeport: { type: String, required: true, trim: true },
  telephone: { type: String, default: '' }
}, { timestamps: true });

clientSchema.index({ nom: 'text', prenom: 'text', numero_cin_passeport: 'text' });

module.exports = mongoose.model('Client', clientSchema);
