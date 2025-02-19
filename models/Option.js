const mongoose = require('mongoose');
const { Schema } = mongoose;
const { OptionType, OptionPosition } = require('../utils/enum');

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
        type: { 
            type: String,
            required: true,
            enum: Object.values(OptionType),
        },
        position: { 
            type: String,
            required: true,
            enum: Object.values(OptionPosition),
        },
    },
    { timestamps: true }
);

const Option = mongoose.model('option', optionSchema);

module.exports = Option;
