import mongoose from 'mongoose';

const addressSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },

  fullName: {
    type: String,
    required: true,
    trim: true
  },

  houseNo: {
    type: String,
    required: true
  },

  district: {
    type: String,
    required: true
  },

  city: {
    type: String,
    required: true
  },

  state: {
    type: String,
    required: true
  },

  pincode: {
    type: Number,
    required: true
  },

  mobile: {
    type: Number,
    required: true
  },

  alternateMobile: {
    type: Number
  },

  landmark: {
    type: String
  },

  addressType: {
    type: String,
    enum: ['HOME', 'OFFICE', 'OTHER'],
    default: 'HOME'
  },

  isDefault: {
    type: Boolean,
    default: false
  }

}, { timestamps: true });

export default mongoose.model('Address', addressSchema);
