const Product = require('../models/Product');
const StockMovement = require('../models/StockMovement');

// GET /api/products
const getProducts = async (req, res) => {
  try {
    const { categorie, est_louable, search, alerte_stock, actif } = req.query;
    const filter = {};
    if (actif !== 'all') filter.actif = actif === 'false' ? false : true;
    if (categorie) filter.categorie = categorie;
    if (est_louable !== undefined) filter.est_louable = est_louable === 'true';
    if (alerte_stock === 'true') filter.$expr = { $lte: ['$quantite_stock', '$seuil_alerte'] };
    if (search) filter.$or = [
      { nom: { $regex: search, $options: 'i' } },
      { code_barre: { $regex: search, $options: 'i' } }
    ];
    const products = await Product.find(filter).populate('fournisseur_id', 'nom').sort({ nom: 1 });
    res.json({ success: true, data: products, total: products.length });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/products/louables
const getLouables = async (req, res) => {
  try {
    const engins = await Product.find({ est_louable: true, actif: true }).sort({ nom: 1 });
    res.json({ success: true, data: engins });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/products/:id
const getProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate('fournisseur_id', 'nom telephone');
    if (!product) return res.status(404).json({ success: false, message: 'Article introuvable' });
    res.json({ success: true, data: product });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/products
const createProduct = async (req, res) => {
  try {
    const product = await Product.create(req.body);
    res.status(201).json({ success: true, data: product, message: 'Article créé avec succès' });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// PUT /api/products/:id
const updateProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!product) return res.status(404).json({ success: false, message: 'Article introuvable' });
    res.json({ success: true, data: product, message: 'Article mis à jour' });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// DELETE /api/products/:id  (archive)
const archiveProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, { actif: false }, { new: true });
    if (!product) return res.status(404).json({ success: false, message: 'Article introuvable' });
    res.json({ success: true, message: 'Article archivé' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/products/:id/ajustement-stock
const ajusterStock = async (req, res) => {
  try {
    const { quantite, type, motif } = req.body; // type: 'entree' | 'sortie' | 'ajustement'
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Article introuvable' });

    const stockAvant = product.quantite_stock;
    let stockApres;
    if (type === 'entree') stockApres = stockAvant + Math.abs(quantite);
    else if (type === 'sortie') stockApres = Math.max(0, stockAvant - Math.abs(quantite));
    else stockApres = quantite; // ajustement direct

    if (stockApres < 0) return res.status(400).json({ success: false, message: 'Stock insuffisant' });

    product.quantite_stock = stockApres;
    await product.save();

    await StockMovement.create({
      article_id: product._id,
      type: type || 'ajustement',
      quantite: Math.abs(stockApres - stockAvant),
      stock_avant: stockAvant,
      stock_apres: stockApres,
      motif: motif || ''
    });

    res.json({ success: true, data: product, message: 'Stock ajusté avec succès' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/products/alertes
const getAlertes = async (req, res) => {
  try {
    const alertes = await Product.find({
      actif: true,
      est_louable: false,
      $expr: { $lte: ['$quantite_stock', '$seuil_alerte'] }
    }).sort({ quantite_stock: 1 });
    res.json({ success: true, data: alertes, count: alertes.length });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/products/valorisation
const getValorisation = async (req, res) => {
  try {
    const result = await Product.aggregate([
      { $match: { actif: true } },
      { $group: {
        _id: '$categorie',
        valeur_total: { $sum: { $multiply: ['$quantite_stock', '$prix_achat'] } },
        nb_articles: { $sum: 1 },
        stock_total: { $sum: '$quantite_stock' }
      }}
    ]);
    const total = result.reduce((sum, r) => sum + r.valeur_total, 0);
    res.json({ success: true, data: result, total_valorisation: total });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getProducts, getLouables, getProduct, createProduct, updateProduct, archiveProduct, ajusterStock, getAlertes, getValorisation };
