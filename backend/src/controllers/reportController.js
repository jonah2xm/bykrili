const Sale = require('../models/Sale');
const LocationSession = require('../models/LocationSession');
const RepairOrder = require('../models/RepairOrder');
const Product = require('../models/Product');

// Helper: get date range for today
const getAujourdhuiRange = () => {
  const debut = new Date(); debut.setHours(0, 0, 0, 0);
  const fin = new Date(); fin.setHours(23, 59, 59, 999);
  return { debut, fin };
};

// GET /api/reports/dashboard
const getDashboard = async (req, res) => {
  try {
    const { debut, fin } = getAujourdhuiRange();

    const [
      ventesJour,
      locationsActives,
      locationsJour,
      reparationsEnCours,
      alertesStock
    ] = await Promise.all([
      Sale.find({ date: { $gte: debut, $lte: fin }, annulee: false }),
      LocationSession.find({ statut: 'en_cours' }).populate('engin_id', 'nom categorie').populate('client_id', 'nom prenom'),
      LocationSession.find({ heure_debut: { $gte: debut, $lte: fin }, statut: 'cloture' }),
      RepairOrder.find({ statut: { $in: ['en_attente', 'en_cours'] } }),
      Product.find({ actif: true, est_louable: false, $expr: { $lte: ['$quantite_stock', '$seuil_alerte'] } })
    ]);

    const caJourVentes = ventesJour.reduce((s, v) => s + v.total_final, 0);
    const caJourLocations = locationsJour.reduce((s, l) => s + l.montant_total, 0);
    const caJourTotal = caJourVentes + caJourLocations;

    res.json({
      success: true,
      data: {
        ca_jour: caJourTotal,
        ca_ventes_jour: caJourVentes,
        ca_locations_jour: caJourLocations,
        nb_ventes_jour: ventesJour.length,
        nb_locations_actives: locationsActives.length,
        locations_actives: locationsActives,
        nb_reparations_en_cours: reparationsEnCours.length,
        nb_alertes_stock: alertesStock.length,
        alertes_stock: alertesStock.slice(0, 5)
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/reports/ventes-journalieres?date=YYYY-MM-DD
const getVentesJournalieres = async (req, res) => {
  try {
    const date = req.query.date ? new Date(req.query.date) : new Date();
    const debut = new Date(date); debut.setHours(0, 0, 0, 0);
    const fin = new Date(date); fin.setHours(23, 59, 59, 999);

    const ventes = await Sale.find({ date: { $gte: debut, $lte: fin } })
      .populate('client_id', 'nom prenom').sort({ date: -1 });

    const total = ventes.filter(v => !v.annulee).reduce((s, v) => s + v.total_final, 0);
    const totalEspeces = ventes.filter(v => !v.annulee && v.mode_paiement === 'especes').reduce((s, v) => s + v.total_final, 0);
    const totalCarte = ventes.filter(v => !v.annulee && v.mode_paiement === 'carte').reduce((s, v) => s + v.total_final, 0);

    res.json({ success: true, data: ventes, stats: { total, totalEspeces, totalCarte, nbVentes: ventes.filter(v => !v.annulee).length } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/reports/mensuel?mois=6&annee=2026
const getRapportMensuel = async (req, res) => {
  try {
    const mois = parseInt(req.query.mois) || new Date().getMonth() + 1;
    const annee = parseInt(req.query.annee) || new Date().getFullYear();
    const debut = new Date(annee, mois - 1, 1);
    const fin = new Date(annee, mois, 0, 23, 59, 59);

    const [ventes, locations, reparations] = await Promise.all([
      Sale.find({ date: { $gte: debut, $lte: fin }, annulee: false }),
      LocationSession.find({ heure_debut: { $gte: debut, $lte: fin }, statut: 'cloture' }),
      RepairOrder.find({ date_entree: { $gte: debut, $lte: fin }, statut: 'termine' })
    ]);

    const caVentes = ventes.reduce((s, v) => s + v.total_final, 0);
    const caLocations = locations.reduce((s, l) => s + l.montant_total, 0);
    const caReparations = reparations.reduce((s, r) => s + r.total_facture, 0);

    // Daily breakdown for chart
    const joursMap = {};
    const allDays = [...ventes.map(v => ({ date: v.date, montant: v.total_final, type: 'vente' })),
                     ...locations.map(l => ({ date: l.heure_debut, montant: l.montant_total, type: 'location' })),
                     ...reparations.map(r => ({ date: r.date_entree, montant: r.total_facture, type: 'reparation' }))];

    allDays.forEach(({ date, montant }) => {
      const jour = new Date(date).getDate();
      joursMap[jour] = (joursMap[jour] || 0) + montant;
    });

    const graphique = Array.from({ length: new Date(annee, mois, 0).getDate() }, (_, i) => ({
      jour: i + 1, total: joursMap[i + 1] || 0
    }));

    res.json({
      success: true,
      data: {
        mois, annee,
        ca_total: caVentes + caLocations + caReparations,
        ca_ventes: caVentes, ca_locations: caLocations, ca_reparations: caReparations,
        nb_ventes: ventes.length, nb_locations: locations.length, nb_reparations: reparations.length,
        graphique
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/reports/top-produits?limit=10
const getTopProduits = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const { date_debut, date_fin } = req.query;
    const matchDate = {};
    if (date_debut || date_fin) {
      matchDate.date = {};
      if (date_debut) matchDate.date.$gte = new Date(date_debut);
      if (date_fin) matchDate.date.$lte = new Date(date_fin);
    }

    const topProduits = await Sale.aggregate([
      { $match: { ...matchDate, annulee: false } },
      { $unwind: '$lignes_vente' },
      { $group: {
        _id: '$lignes_vente.article_id',
        nom: { $first: '$lignes_vente.nom_article' },
        quantite_vendue: { $sum: '$lignes_vente.quantite' },
        chiffre_affaires: { $sum: '$lignes_vente.sous_total' }
      }},
      { $sort: { quantite_vendue: -1 } },
      { $limit: limit }
    ]);

    res.json({ success: true, data: topProduits });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/reports/locations?date_debut=&date_fin=
const getRapportLocations = async (req, res) => {
  try {
    const { date_debut, date_fin } = req.query;
    const filter = { statut: 'cloture' };
    if (date_debut || date_fin) {
      filter.heure_debut = {};
      if (date_debut) filter.heure_debut.$gte = new Date(date_debut);
      if (date_fin) filter.heure_debut.$lte = new Date(new Date(date_fin).setHours(23, 59, 59));
    }

    const locations = await LocationSession.find(filter)
      .populate('engin_id', 'nom categorie')
      .populate('client_id', 'nom prenom').sort({ heure_debut: -1 });

    const totalRevenu = locations.reduce((s, l) => s + l.montant_total, 0);
    const totalDureeH = locations.reduce((s, l) => s + l.duree_facturee_minutes, 0) / 60;

    const parEngin = {};
    locations.forEach(l => {
      const nom = l.engin_id?.nom || 'Inconnu';
      if (!parEngin[nom]) parEngin[nom] = { nb_locations: 0, revenu: 0 };
      parEngin[nom].nb_locations++;
      parEngin[nom].revenu += l.montant_total;
    });

    res.json({
      success: true,
      data: locations,
      stats: { total_revenu: totalRevenu, total_duree_heures: Math.round(totalDureeH * 10) / 10, nb_locations: locations.length, par_engin: parEngin }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getDashboard, getVentesJournalieres, getRapportMensuel, getTopProduits, getRapportLocations };
