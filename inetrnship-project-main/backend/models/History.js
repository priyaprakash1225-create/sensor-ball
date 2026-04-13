// backend/models/History.js
const mongoose = require('mongoose');

const HistorySchema = new mongoose.Schema({
  prompt: { type: String, required: true },
  result: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('History', HistorySchema);
