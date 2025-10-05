const mongoose = require('mongoose');
const { Schema } = mongoose;

const profilSchema = Schema({
    fr: {
        type: String,
        required: true,
    },
    en: {
        type: String,
        required: true,
    },

}, { timestamps: true });

const profil = mongoose.model('profil', profilSchema);

module.exports = profil;
