const mongoose = require('mongoose');

const ImprintNoProgramSchema = new mongoose.Schema({

    imprintId: {type: mongoose.Schema.Types.ObjectId, ref: 'imprints'},
    // programId: { type: mongoose.Schema.Types.ObjectId, ref: 'programs' },

}, { timestamps: true });

const imprintNoProgram = mongoose.model('imprintNoProgram', ImprintNoProgramSchema);

module.exports = imprintNoProgram;