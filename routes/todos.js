const express = require('express');
const router = express.Router();
const Todo = require('../models/todo');

router.get('/', async (req, res) => {
  const list = await Todo.find().lean();
  res.json(list);
});

router.post('/', async (req, res) => {
  const item = new Todo(req.body);
  await item.save();
  res.status(201).json(item);
});

module.exports = router;
