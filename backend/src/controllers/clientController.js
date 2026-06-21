const Client = require('../models/Client');

const getClients = async (req, res) => {
  try {
    const { search } = req.query;
    const filter = search
      ? { $or: [
          { nom: { $regex: search, $options: 'i' } },
          { prenom: { $regex: search, $options: 'i' } },
          { numero_cin_passeport: { $regex: search, $options: 'i' } },
          { telephone: { $regex: search, $options: 'i' } }
        ]}
      : {};
    const clients = await Client.find(filter).sort({ nom: 1 });
    res.json({ success: true, data: clients, total: clients.length });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getClient = async (req, res) => {
  try {
    const client = await Client.findById(req.params.id);
    if (!client) return res.status(404).json({ success: false, message: 'Client introuvable' });
    res.json({ success: true, data: client });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const createClient = async (req, res) => {
  try {
    const client = await Client.create(req.body);
    res.status(201).json({ success: true, data: client, message: 'Client créé' });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const updateClient = async (req, res) => {
  try {
    const client = await Client.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!client) return res.status(404).json({ success: false, message: 'Client introuvable' });
    res.json({ success: true, data: client, message: 'Client mis à jour' });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const deleteClient = async (req, res) => {
  try {
    const client = await Client.findByIdAndDelete(req.params.id);
    if (!client) return res.status(404).json({ success: false, message: 'Client introuvable' });
    res.json({ success: true, message: 'Client supprimé' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getClients, getClient, createClient, updateClient, deleteClient };
