const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User } = require('../models');
const { auth } = require('../middleware/auth');

const sign = (u) => ({
  token: jwt.sign({ id: u._id }, process.env.JWT_SECRET || 'secret', { expiresIn: '7d' }),
  user: { id: u._id, name: u.name, email: u.email, role: u.role },
});

router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: 'Champs requis' });
    if (await User.findOne({ email: email.toLowerCase() })) return res.status(400).json({ message: 'Email deja utilise' });
    const u = await User.create({ name, email, password: await bcrypt.hash(password, 10), role: 'user' });
    res.status(201).json(sign(u));
  } catch (e) { res.status(500).json({ message: e.message }); }
});

router.post('/login', async (req, res) => {
  const u = await User.findOne({ email: (req.body.email || '').toLowerCase() });
  if (!u || !(await bcrypt.compare(req.body.password || '', u.password)))
    return res.status(401).json({ message: 'Email ou mot de passe incorrect' });
  res.json(sign(u));
});

router.get('/me', auth, (req, res) => res.json(req.user));

module.exports = router;
