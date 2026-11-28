const { Schema, model } = require('mongoose');

const User = model('User', new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['admin', 'user'], default: 'user' },
}, { timestamps: true }));

const Destination = model('Destination', new Schema({
  city: { type: String, required: true },     // ville marocaine
  region: { type: String, required: true },
  available: { type: Boolean, default: true },   // l'admin dit: disponible ou non
  delayDays: { type: Number, default: 3 },
}, { timestamps: true }));

const Order = model('Order', new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  destination: { type: Schema.Types.ObjectId, ref: 'Destination', required: true },
  status: { type: String, enum: ['pending', 'validated', 'shipped', 'delivered', 'cancelled'], default: 'pending' },
  recipientName: { type: String, required: true },
  recipientPhone: { type: String, required: true },
  address: { type: String, required: true },
}, { timestamps: true }));

const Parcel = model('Parcel', new Schema({
  order: { type: Schema.Types.ObjectId, ref: 'Order', required: true },
  description: { type: String, required: true },
  available: { type: Boolean, default: true },   // true = kayna, false = annule / non disponible
  status: { type: String, enum: ['preparing', 'in_transit', 'delivered', 'returned'], default: 'preparing' },
  trackingNumber: String,
}, { timestamps: true }));

module.exports = { User, Destination, Order, Parcel };
