const express = require('express');
const mongoose = require('mongoose');
const todosRoute = require('./routes/todos');

const app = express();
app.use(express.json());
app.use('/todos', todosRoute);

const port = process.env.PORT || 3000;
const mongoUri = process.env.MONGO_URI;

if (!mongoUri) {
  console.error('MONGO_URI not set. Set it in App Settings or .env');
  process.exit(1);
}

mongoose.connect(mongoUri, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => {
    console.log('MongoDB connected');
    app.listen(port, () => console.log(`Listening on ${port}`));
  })
  .catch(err => {
    console.error('Mongo connection error:', err);
    process.exit(1);
  });
