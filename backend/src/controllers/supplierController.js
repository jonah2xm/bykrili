const Supplier = require('../models/Supplier');

const getSuppliers = async (req, res) => {
  try {
    const { search } = req.query;
    const filter = { actif: true };
    if (search) filter.$or = [
      { nom: { $regex: search, $options: 'i' } },
      { telephone: { $regex: search, $options: 'i' } }
    ];
    const suppliers = await Supplier.find(filter).sort({ nom: 1 });
    res.json({ success: true, data: suppliers });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getSupplier = async (req, res) => {
  try {
    const supplier = await Supplier.findById(req.params.id);
    if (!supplier) return res.status(404).json({ success: false, message: 'Fournisseur introuvable' });
    res.json({ success: true, data: supplier });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const createSupplier = async (req, res) => {
  try {
    const supplier = await Supplier.create(req.body);
    res.status(201).json({ success: true, data: supplier, message: 'Fournisseur créé' });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const updateSupplier = async (req, res) => {
  try {
    const supplier = await Supplier.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!supplier) return res.status(404).json({ success: false, message: 'Fournisseur introuvable' });
    res.json({ success: true, data: supplier, message: 'Fournisseur mis à jour' });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const deleteSupplier = async (req, res) => {
  try {
    await Supplier.findByIdAndUpdate(req.params.id, { actif: false });
    res.json({ success: true, message: 'Fournisseur archivé' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getSuppliers, getSupplier, createSupplier, updateSupplier, deleteSupplier };
