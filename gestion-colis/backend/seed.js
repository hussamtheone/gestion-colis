require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { User, Destination, Order, Parcel } = require('./models');

(async () => {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/gestion_colis');
  await User.deleteMany({ email: { $in: ['admin@test.com', 'user@test.com'] } });
  await User.create([
    { name: 'Admin', email: 'admin@test.com', password: await bcrypt.hash('admin123', 10), role: 'admin' },
    { name: 'Client Demo', email: 'user@test.com', password: await bcrypt.hash('user123', 10), role: 'user' },
  ]);
  await Promise.all([Destination.deleteMany({}), Order.deleteMany({}), Parcel.deleteMany({})]);
  await Destination.create([
    { city: 'Casablanca', region: 'Casablanca-Settat', delayDays: 1 },
    { city: 'Rabat', region: 'Rabat-Sale-Kenitra', delayDays: 1 },
    { city: 'Marrakech', region: 'Marrakech-Safi', delayDays: 2 },
    { city: 'Fes', region: 'Fes-Meknes', delayDays: 2 },
    { city: 'Tanger', region: 'Tanger-Tetouan-Al Hoceima', delayDays: 2 },
    { city: 'Agadir', region: 'Souss-Massa', delayDays: 3 },
    { city: 'Oujda', region: 'Oriental', delayDays: 3 },
    { city: 'Laayoune', region: 'Laayoune-Sakia El Hamra', delayDays: 4, available: false },
  ]);
  console.log('Seed OK: admin@test.com/admin123 , user@test.com/user123');
  process.exit(0);
})();
