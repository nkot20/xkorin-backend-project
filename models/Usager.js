const mongoose = require('mongoose');
const aggregatePaginate = require('mongoose-aggregate-paginate-v2');
const { Schema } = require('mongoose');

const UsagerSchema = new Schema({
    profil_id: [{ type: Schema.Types.ObjectId, ref: 'profil' }],
    user_id: [{ type: Schema.Types.ObjectId, ref: 'users' }],
      matrimonial_status: {
        type: String,
        enum: ['Single', 'Married', 'Others'],
      },
      level_of_education: {
        type: String,
        enum: ['Self-taugh', '1st School Living Certificate ', 'GCE O Level/ CAP', 'GCE A Level', '1st year Undergraduate', '2nd year undergraduate', '3rd year undergraduate', 'Postgraduate +1year', 'Masters', 'PhD', 'Other']
      },
      mobile_no: {
        type: String,
        required: false,
      },
      birthdate: {
        type: Date,
        required: false,
      },
      gender: {
        type: String,
      },
      function: {
        type: String
      },
      created_date: {
        type: Date,
        default: Date.now(),
      },
      updated_date: {
        type: Date,
        default: Date.now(),
      },
}, { timestamps: true });


UsagerSchema.plugin(aggregatePaginate);

const usager = mongoose.model('usager', UsagerSchema);
module.exports = usager;

