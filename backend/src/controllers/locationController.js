const LocationSession = require('../models/LocationSession');
const Product = require('../models/Product');
const RentalRate = require('../models/RentalRate');

// Arrondi par tranches de 30 minutes (vers le haut)
const arrondirDuree = (minutes) => {
  if (minutes <= 0) return 30;
  return Math.ceil(minutes / 30) * 30;
};

// POST /api/locations/demarrer
const demarrerLocation = async (req, res) => {
  try {
    const { engin_id, client_id, caution_montant } = req.body;

    const engin = await Product.findById(engin_id);
    if (!engin || !engin.est_louable) {
      return res.status(400).json({ success: false, message: 'Engin introuvable ou non louable' });
    }
    if (engin.etat_location !== 'disponible') {
      return res.status(400).json({ success: false, message: `Engin non disponible (statut: ${engin.etat_location})` });
    }

    // Get tariff
    const tarifConfig = await RentalRate.findOne({ categorie: engin.categorie });
    const tarifHoraire = tarifConfig ? tarifConfig.tarif_horaire : 200;
    const cautionDefault = tarifConfig ? tarifConfig.caution_montant : 0;

    const session = await LocationSession.create({
      engin_id,
      client_id,
      heure_debut: new Date(),
      tarif_horaire: tarifHoraire,
      caution_montant: caution_montant !== undefined ? caution_montant : cautionDefault,
      statut: 'en_cours'
    });

    // Mark engin as in rental
    engin.etat_location = 'en_location';
    await engin.save();

    await session.populate([
      { path: 'engin_id', select: 'nom categorie' },
      { path: 'client_id', select: 'nom prenom numero_cin_passeport' }
    ]);

    res.status(201).json({ success: true, data: session, message: 'Location démarrée' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/locations/:id/cloturer
const cloturerLocation = async (req, res) => {
  try {
    const { mode_paiement } = req.body;
    const session = await LocationSession.findById(req.params.id);
    if (!session) return res.status(404).json({ success: false, message: 'Session introuvable' });
    if (session.statut === 'cloture') return res.status(400).json({ success: false, message: 'Session déjà clôturée' });

    const heureFin = new Date();
    const dureeReelleMinutes = Math.round((heureFin - session.heure_debut) / 60000);
    const dureeFactureeMinutes = arrondirDuree(dureeReelleMinutes);
    const montantTotal = (session.tarif_horaire / 60) * dureeFactureeMinutes;

    session.heure_fin = heureFin;
    session.duree_minutes = dureeReelleMinutes;
    session.duree_facturee_minutes = dureeFactureeMinutes;
    session.montant_total = Math.round(montantTotal);
    session.statut = 'cloture';
    session.mode_paiement = mode_paiement || 'especes';
    session.paye = true;
    await session.save();

    // Free the engin
    const engin = await Product.findById(session.engin_id);
    if (engin) { engin.etat_location = 'disponible'; await engin.save(); }

    await session.populate([
      { path: 'engin_id', select: 'nom categorie' },
      { path: 'client_id', select: 'nom prenom' }
    ]);

    res.json({ success: true, data: session, message: 'Location clôturée avec succès' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/locations
const getLocations = async (req, res) => {
  try {
    const { statut, date_debut, date_fin, engin_id, limit = 50, page = 1 } = req.query;
    const filter = {};
    if (statut) filter.statut = statut;
    if (engin_id) filter.engin_id = engin_id;
    if (date_debut || date_fin) {
      filter.heure_debut = {};
      if (date_debut) filter.heure_debut.$gte = new Date(date_debut);
      if (date_fin) filter.heure_debut.$lte = new Date(new Date(date_fin).setHours(23, 59, 59));
    }
    const skip = (Number(page) - 1) * Number(limit);
    const [sessions, total] = await Promise.all([
      LocationSession.find(filter)
        .populate('engin_id', 'nom categorie')
        .populate('client_id', 'nom prenom numero_cin_passeport telephone')
        .sort({ heure_debut: -1 }).skip(skip).limit(Number(limit)),
      LocationSession.countDocuments(filter)
    ]);
    res.json({ success: true, data: sessions, total, page: Number(page) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/locations/actives
const getLocationsActives = async (req, res) => {
  try {
    const actives = await LocationSession.find({ statut: 'en_cours' })
      .populate('engin_id', 'nom categorie')
      .populate('client_id', 'nom prenom telephone')
      .sort({ heure_debut: -1 });
    res.json({ success: true, data: actives, count: actives.length });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/locations/:id
const getLocation = async (req, res) => {
  try {
    const session = await LocationSession.findById(req.params.id)
      .populate('engin_id', 'nom categorie')
      .populate('client_id', 'nom prenom numero_cin_passeport telephone');
    if (!session) return res.status(404).json({ success: false, message: 'Session introuvable' });
    res.json({ success: true, data: session });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { demarrerLocation, cloturerLocation, getLocations, getLocationsActives, getLocation };
