require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const app = express();
app.use(cors());
app.use(express.json());
app.use('/api/auth', require('./routes/auth'));
app.use('/api', require('./routes/resources'));

mongoose
  .connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/gestion_colis')
  .then(() => {
    console.log('MongoDB connecte');
    app.listen(process.env.PORT || 5000, () => console.log('API sur http://localhost:' + (process.env.PORT || 5000)));
  })
  .catch((e) => console.error('Erreur MongoDB:', e.message));
