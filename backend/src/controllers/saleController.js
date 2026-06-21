const Sale = require('../models/Sale');
const Product = require('../models/Product');
const StockMovement = require('../models/StockMovement');

// POST /api/sales
const createSale = async (req, res) => {
  try {
    const { lignes_vente, remise_globale_pct, mode_paiement, montant_recu, client_id } = req.body;
    if (!lignes_vente || lignes_vente.length === 0) {
      return res.status(400).json({ success: false, message: 'Au moins un article requis' });
    }

    // Validate stock and get product info
    const lignesValidees = [];
    for (const ligne of lignes_vente) {
      const product = await Product.findById(ligne.article_id);
      if (!product || !product.actif) {
        return res.status(400).json({ success: false, message: `Article ${ligne.article_id} introuvable` });
      }
      if (product.quantite_stock < ligne.quantite) {
        return res.status(400).json({
          success: false,
          message: `Stock insuffisant pour "${product.nom}" (disponible: ${product.quantite_stock})`
        });
      }
      const remise = ligne.remise_pct || 0;
      const prixApresRemise = ligne.prix_unitaire * (1 - remise / 100);
      lignesValidees.push({
        article_id: product._id,
        nom_article: product.nom,
        quantite: ligne.quantite,
        prix_unitaire: ligne.prix_unitaire,
        remise_pct: remise,
        sous_total: prixApresRemise * ligne.quantite
      });
    }

    const sousTotalBrut = lignesValidees.reduce((s, l) => s + l.sous_total, 0);
    const remiseGlobale = remise_globale_pct || 0;
    const remiseMontant = sousTotalBrut * (remiseGlobale / 100);
    const totalFinal = sousTotalBrut - remiseMontant;
    const rendu = mode_paiement === 'especes' ? Math.max(0, (montant_recu || 0) - totalFinal) : 0;

    const sale = await Sale.create({
      client_id: client_id || null,
      lignes_vente: lignesValidees,
      sous_total: sousTotalBrut,
      remise_globale_pct: remiseGlobale,
      remise_globale_montant: remiseMontant,
      total_final: totalFinal,
      mode_paiement,
      montant_recu: montant_recu || totalFinal,
      rendu_monnaie: rendu
    });

    // Deduct stock
    for (const ligne of lignesValidees) {
      const product = await Product.findById(ligne.article_id);
      const stockAvant = product.quantite_stock;
      product.quantite_stock -= ligne.quantite;
      await product.save();
      await StockMovement.create({
        article_id: product._id,
        type: 'vente',
        quantite: ligne.quantite,
        stock_avant: stockAvant,
        stock_apres: product.quantite_stock,
        motif: `Vente ${sale.numero_vente}`,
        reference_id: sale._id,
        reference_type: 'Sale'
      });
    }

    res.status(201).json({ success: true, data: sale, message: 'Vente enregistrée avec succès' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/sales
const getSales = async (req, res) => {
  try {
    const { date_debut, date_fin, annulee, limit = 50, page = 1 } = req.query;
    const filter = {};
    if (annulee !== undefined) filter.annulee = annulee === 'true';
    if (date_debut || date_fin) {
      filter.date = {};
      if (date_debut) filter.date.$gte = new Date(date_debut);
      if (date_fin) filter.date.$lte = new Date(new Date(date_fin).setHours(23, 59, 59));
    }
    const skip = (Number(page) - 1) * Number(limit);
    const [sales, total] = await Promise.all([
      Sale.find(filter).populate('client_id', 'nom prenom').sort({ date: -1 }).skip(skip).limit(Number(limit)),
      Sale.countDocuments(filter)
    ]);
    res.json({ success: true, data: sales, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/sales/:id
const getSale = async (req, res) => {
  try {
    const sale = await Sale.findById(req.params.id).populate('client_id', 'nom prenom telephone');
    if (!sale) return res.status(404).json({ success: false, message: 'Vente introuvable' });
    res.json({ success: true, data: sale });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/sales/:id/annuler
const annulerVente = async (req, res) => {
  try {
    const { motif } = req.body;
    if (!motif) return res.status(400).json({ success: false, message: 'Motif d\'annulation requis' });
    const sale = await Sale.findById(req.params.id);
    if (!sale) return res.status(404).json({ success: false, message: 'Vente introuvable' });
    if (sale.annulee) return res.status(400).json({ success: false, message: 'Vente déjà annulée' });

    sale.annulee = true;
    sale.motif_annulation = motif;
    await sale.save();

    // Restore stock
    for (const ligne of sale.lignes_vente) {
      const product = await Product.findById(ligne.article_id);
      if (product) {
        const stockAvant = product.quantite_stock;
        product.quantite_stock += ligne.quantite;
        await product.save();
        await StockMovement.create({
          article_id: product._id,
          type: 'entree',
          quantite: ligne.quantite,
          stock_avant: stockAvant,
          stock_apres: product.quantite_stock,
          motif: `Annulation vente ${sale.numero_vente}: ${motif}`,
          reference_id: sale._id,
          reference_type: 'Sale'
        });
      }
    }

    res.json({ success: true, message: 'Vente annulée et stock restauré' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { createSale, getSales, getSale, annulerVente };
