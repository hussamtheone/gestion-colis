const jwt = require('jsonwebtoken');
const { User } = require('../models');

exports.auth = async (req, res, next) => {
  try {
    const token = (req.headers.authorization || '').split(' ')[1];
    const { id } = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    req.user = await User.findById(id);
    if (!req.user) throw new Error('no user');
    next();
  } catch {
    res.status(401).json({ message: 'Non autorise' });
  }
};

exports.admin = (req, res, next) =>
  req.user.role === 'admin' ? next() : res.status(403).json({ message: 'Acces admin requis' });
