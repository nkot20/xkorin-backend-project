
const mongoose = require('mongoose');
const { Schema } = mongoose;

const optionSchema = Schema(
    {
        value: {
            type: Number,
            required: true,
        },
        isItImportant: {
            type: Boolean,
            default: false,
        },
        en: { 
            type: String,
            required: true,
        },
        fr: { 
            type: String,
            required: true,
        },
    },
    { timestamps: true }
);

const Option = mongoose.model('option', optionSchema);

module.exports = Option;
