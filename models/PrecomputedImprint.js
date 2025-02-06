const mongoose = require('mongoose');

const PrecomputedImprintSchema = new mongoose.Schema({
    examId: {
         type: mongoose.Schema.Types.ObjectId ,
         ref: 'exan', 
         required: true
     },
    imprintId: { 
        type: mongoose.Schema.Types.ObjectId
        , ref: 'imprint',
         required: true },
    score: { 
        type: Number,
         required: true 
        },
    computedAt: { type: Date, 
        default: Date.now }
  }, { timestamps: true });

  const precomputedImprint = mongoose.model('precomputedImprint', PrecomputedImprintSchema);

  module.exports = precomputedImprint;