const r = require('express').Router();
const { User, Destination, Order, Parcel } = require('../models');
const { auth, admin } = require('../middleware/auth');

r.use(auth);
const wrap = (fn) => (req, res) => fn(req, res).catch((e) => res.status(500).json({ message: e.message }));
const tracking = () => 'TRK' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 6).toUpperCase();

// ---------- Destinations ----------
r.get('/destinations', wrap(async (q, s) => s.json(await Destination.find().sort('city'))));
r.post('/destinations', admin, wrap(async (q, s) => s.status(201).json(await Destination.create(q.body))));
r.put('/destinations/:id', admin, wrap(async (q, s) =>
  s.json(await Destination.findByIdAndUpdate(q.params.id, q.body, { new: true }))));
r.delete('/destinations/:id', admin, wrap(async (q, s) => {
  if (await Order.exists({ destination: q.params.id }))
    return s.status(400).json({ message: 'Destination utilisee par des commandes' });
  await Destination.findByIdAndDelete(q.params.id);
  s.json({ ok: true });
}));

// ---------- Orders ----------
r.get('/orders', wrap(async (q, s) => {
  const filter = q.user.role === 'admin' ? {} : { user: q.user._id };
  const orders = await Order.find(filter).populate('user', 'name email').populate('destination').sort('-createdAt').lean();
  const parcels = await Parcel.find({ order: { $in: orders.map((o) => o._id) } }).lean();
  orders.forEach((o) => (o.parcels = parcels.filter((p) => String(p.order) === String(o._id))));
  s.json(orders);
}));

r.post('/orders', wrap(async (q, s) => {
  const { destination, parcels = [], recipientName, recipientPhone, address } = q.body;
  const phone = String(recipientPhone || '').replace(/[\s.-]/g, '');
  if (!recipientName || !address) return s.status(400).json({ message: 'Nom et adresse du destinataire requis' });
  if (!/^(\+212|0)[5-7]\d{8}$/.test(phone)) return s.status(400).json({ message: 'Telephone marocain invalide (ex: 0612345678)' });
  const dest = await Destination.findById(destination);
  if (!dest) return s.status(400).json({ message: 'Destination invalide' });
  if (!parcels.length) return s.status(400).json({ message: 'Ajoutez au moins un colis' });
  if (!dest.available) return s.status(400).json({ message: 'Cette destination n\'est pas disponible pour le moment' });
  const list = parcels.filter((p) => p.description && p.description.trim());
  if (!list.length) return s.status(400).json({ message: 'Decrivez au moins un colis' });
  const order = await Order.create({ user: q.user._id, destination, recipientName, recipientPhone: phone, address });
  await Parcel.insertMany(list.map((p) => ({ order: order._id, description: p.description.trim(), trackingNumber: tracking() })));
  s.status(201).json(order);
}));

r.put('/orders/:id', admin, wrap(async (q, s) =>
  s.json(await Order.findByIdAndUpdate(q.params.id, { status: q.body.status }, { new: true }))));
r.delete('/orders/:id', admin, wrap(async (q, s) => {
  await Parcel.deleteMany({ order: q.params.id });
  await Order.findByIdAndDelete(q.params.id);
  s.json({ ok: true });
}));

// ---------- Parcels ----------
r.get('/parcels', wrap(async (q, s) => {
  let filter = {};
  if (q.user.role !== 'admin') {
    const ids = (await Order.find({ user: q.user._id }).select('_id')).map((o) => o._id);
    filter = { order: { $in: ids } };
  }
  s.json(await Parcel.find(filter)
    .populate({ path: 'order', populate: [{ path: 'user', select: 'name' }, { path: 'destination' }] })
    .sort('-createdAt'));
}));
r.put('/parcels/:id', admin, wrap(async (q, s) => {
  const upd = {};
  if (q.body.status !== undefined) upd.status = q.body.status;
  if (q.body.available !== undefined) upd.available = !!q.body.available;   // annuler / reactiver
  s.json(await Parcel.findByIdAndUpdate(q.params.id, upd, { new: true }));
}));
r.delete('/parcels/:id', admin, wrap(async (q, s) => { await Parcel.findByIdAndDelete(q.params.id); s.json({ ok: true }); }));

// ---------- Users (admin) ----------
r.get('/users', admin, wrap(async (q, s) => s.json(await User.find().select('-password').sort('-createdAt'))));
r.delete('/users/:id', admin, wrap(async (q, s) => {
  if (String(q.user._id) === q.params.id) return s.status(400).json({ message: 'Impossible de se supprimer' });
  await User.findByIdAndDelete(q.params.id);
  s.json({ ok: true });
}));

// ---------- Stats ----------
r.get('/stats', wrap(async (q, s) => {
  if (q.user.role === 'admin') {
    const [users, orders, inTransit, delivered, cancelled, top] = await Promise.all([
      User.countDocuments(), Order.countDocuments(),
      Parcel.countDocuments({ status: 'in_transit', available: true }),
      Parcel.countDocuments({ status: 'delivered', available: true }),
      Parcel.countDocuments({ available: false }),
      Order.aggregate([
        { $group: { _id: '$destination', count: { $sum: 1 } } }, { $sort: { count: -1 } }, { $limit: 5 },
        { $lookup: { from: 'destinations', localField: '_id', foreignField: '_id', as: 'd' } }, { $unwind: '$d' },
      ]),
    ]);
    return s.json({
      users, orders, inTransit, delivered, cancelled,
      topDestinations: top.map((t) => ({ name: `${t.d.city} (${t.d.region})`, count: t.count })),
    });
  }
  const ids = (await Order.find({ user: q.user._id }).select('_id')).map((o) => o._id);
  s.json({
    orders: ids.length,
    inTransit: await Parcel.countDocuments({ order: { $in: ids }, status: 'in_transit', available: true }),
    delivered: await Parcel.countDocuments({ order: { $in: ids }, status: 'delivered', available: true }),
    cancelled: await Parcel.countDocuments({ order: { $in: ids }, available: false }),
  });
}));

module.exports = r;
