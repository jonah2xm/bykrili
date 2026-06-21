const RentalRate = require('../models/RentalRate');

const getTarifs = async (req, res) => {
  try {
    const tarifs = await RentalRate.find();
    res.json({ success: true, data: tarifs });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const upsertTarif = async (req, res) => {
  try {
    const { categorie, tarif_horaire, caution_montant } = req.body;
    const tarif = await RentalRate.findOneAndUpdate(
      { categorie },
      { categorie, tarif_horaire, caution_montant },
      { new: true, upsert: true, runValidators: true }
    );
    res.json({ success: true, data: tarif, message: 'Tarif mis à jour' });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// Initialize default tariffs on first run
const initDefaultTarifs = async () => {
  try {
    const count = await RentalRate.countDocuments();
    if (count === 0) {
      await RentalRate.insertMany([
        { categorie: 'velo', tarif_horaire: 200, caution_montant: 1000 },
        { categorie: 'scooter', tarif_horaire: 350, caution_montant: 2000 }
      ]);
      console.log('✅ Tarifs de location par défaut initialisés');
    }
  } catch (error) {
    console.error('Erreur init tarifs:', error.message);
  }
};

module.exports = { getTarifs, upsertTarif, initDefaultTarifs };
