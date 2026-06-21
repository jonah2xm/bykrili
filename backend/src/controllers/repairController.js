const RepairOrder = require('../models/RepairOrder');
const Product = require('../models/Product');
const StockMovement = require('../models/StockMovement');

const getRepairs = async (req, res) => {
  try {
    const { statut, search, date_debut, date_fin, limit = 50, page = 1 } = req.query;
    const filter = {};
    if (statut) filter.statut = statut;
    if (date_debut || date_fin) {
      filter.date_entree = {};
      if (date_debut) filter.date_entree.$gte = new Date(date_debut);
      if (date_fin) filter.date_entree.$lte = new Date(new Date(date_fin).setHours(23, 59, 59));
    }
    if (search) filter.$or = [
      { numero_ordre: { $regex: search, $options: 'i' } },
      { nom_client_externe: { $regex: search, $options: 'i' } },
      { description_vehicule: { $regex: search, $options: 'i' } }
    ];
    const skip = (Number(page) - 1) * Number(limit);
    const [repairs, total] = await Promise.all([
      RepairOrder.find(filter).populate('client_id', 'nom prenom telephone').sort({ date_entree: -1 }).skip(skip).limit(Number(limit)),
      RepairOrder.countDocuments(filter)
    ]);
    res.json({ success: true, data: repairs, total, page: Number(page) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getRepair = async (req, res) => {
  try {
    const repair = await RepairOrder.findById(req.params.id).populate('client_id', 'nom prenom telephone');
    if (!repair) return res.status(404).json({ success: false, message: 'Ordre introuvable' });
    res.json({ success: true, data: repair });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const createRepair = async (req, res) => {
  try {
    const repair = await RepairOrder.create(req.body);
    res.status(201).json({ success: true, data: repair, message: `Ordre ${repair.numero_ordre} créé` });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const updateRepair = async (req, res) => {
  try {
    const repair = await RepairOrder.findById(req.params.id);
    if (!repair) return res.status(404).json({ success: false, message: 'Ordre introuvable' });

    // If adding new parts, deduct from stock
    const anciennesPieces = repair.pieces_utilisees.map(p => p.article_id.toString());
    const nouvellesPieces = (req.body.pieces_utilisees || []);

    Object.assign(repair, req.body);

    // Recalculate totals via pre-save hook
    await repair.save();

    res.json({ success: true, data: repair, message: 'Ordre mis à jour' });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const updateStatut = async (req, res) => {
  try {
    const { statut } = req.body;
    const validStatuts = ['en_attente', 'en_cours', 'termine', 'annule'];
    if (!validStatuts.includes(statut)) {
      return res.status(400).json({ success: false, message: 'Statut invalide' });
    }
    const repair = await RepairOrder.findById(req.params.id);
    if (!repair) return res.status(404).json({ success: false, message: 'Ordre introuvable' });

    const ancienStatut = repair.statut;
    repair.statut = statut;
    if (statut === 'termine' && !repair.date_sortie) repair.date_sortie = new Date();

    // Deduct stock when moving to "en_cours" with parts
    if (statut === 'en_cours' && ancienStatut === 'en_attente' && repair.pieces_utilisees.length > 0) {
      for (const piece of repair.pieces_utilisees) {
        const product = await Product.findById(piece.article_id);
        if (product && product.quantite_stock >= piece.quantite) {
          const stockAvant = product.quantite_stock;
          product.quantite_stock -= piece.quantite;
          await product.save();
          await StockMovement.create({
            article_id: product._id, type: 'reparation', quantite: piece.quantite,
            stock_avant: stockAvant, stock_apres: product.quantite_stock,
            motif: `Réparation ${repair.numero_ordre}`, reference_id: repair._id, reference_type: 'RepairOrder'
          });
        }
      }
    }

    await repair.save();
    res.json({ success: true, data: repair, message: `Statut mis à jour: ${statut}` });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getRepairs, getRepair, createRepair, updateRepair, updateStatut };
