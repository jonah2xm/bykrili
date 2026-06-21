const jwt = require('jsonwebtoken');
const User = require('../models/User');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '8h' });
};

// POST /api/auth/login
const login = async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ success: false, message: 'Identifiant et mot de passe requis' });
    }
    const user = await User.findOne({ username: username.trim() });
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ success: false, message: 'Identifiant ou mot de passe incorrect' });
    }
    if (!user.actif) {
      return res.status(401).json({ success: false, message: 'Compte désactivé' });
    }
    const token = generateToken(user._id);
    res.json({
      success: true,
      token,
      user: { id: user._id, username: user.username, role: user.role }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/auth/me
const getMe = async (req, res) => {
  res.json({ success: true, user: { id: req.user._id, username: req.user.username, role: req.user.role } });
};

// POST /api/auth/change-password
const changePassword = async (req, res) => {
  try {
    const { ancienMotDePasse, nouveauMotDePasse } = req.body;
    const user = await User.findById(req.user._id);
    if (!(await user.comparePassword(ancienMotDePasse))) {
      return res.status(400).json({ success: false, message: 'Ancien mot de passe incorrect' });
    }
    if (nouveauMotDePasse.length < 6) {
      return res.status(400).json({ success: false, message: 'Le nouveau mot de passe doit contenir au moins 6 caractères' });
    }
    user.password = nouveauMotDePasse;
    await user.save();
    res.json({ success: true, message: 'Mot de passe modifié avec succès' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/auth/setup (initial admin creation - only if no user exists)
const setup = async (req, res) => {
  try {
    const count = await User.countDocuments();
    if (count > 0) {
      return res.status(400).json({ success: false, message: 'Un compte administrateur existe déjà' });
    }
    const { username, password } = req.body;
    if (!username || !password || password.length < 6) {
      return res.status(400).json({ success: false, message: 'Identifiant et mot de passe (min 6 chars) requis' });
    }
    const user = await User.create({ username, password, role: 'admin' });
    const token = generateToken(user._id);
    res.status(201).json({
      success: true,
      message: 'Compte administrateur créé',
      token,
      user: { id: user._id, username: user.username, role: user.role }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { login, getMe, changePassword, setup };
