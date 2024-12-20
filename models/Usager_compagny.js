// user_company.js
const mongoose = require('mongoose');
const { Schema } = mongoose;

const UserCompanySchema = new Schema({
  user: {
    type: Schema.Types.ObjectId,
    ref: 'users',    // Reference to the User model
    required: true
  },
  company: {
    type: Schema.Types.ObjectId,
    ref: 'companies', // Reference to the Company model
    required: true
  },
  isPromoter: {
    type: Boolean,
    default: false // Indicates if the user is a promoter for this company
  }
}, { timestamps: true });

// Create the model for User-Company relationships
const UserCompany = mongoose.model('user_companies', UserCompanySchema);
module.exports = UserCompany;
