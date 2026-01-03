import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: String,
  username: {type: String,required: true,unique: true,lowercase: true,trim: true},
  email: { type: String, unique: true },
  mobile: {type:String,unique :true,sparse:true},
  password:{type:String,unique :true,},
  referral_code: String,
  referred_by: mongoose.Schema.Types.ObjectId,
isVerified: { type: Boolean, default: false },
  status: {type: String,enum: ['ACTIVE', 'BLOCKED'],default: 'ACTIVE'},
role:{type:String ,enum:  ['ADMIN','USER'],default:'USER'},
mailChangeOTP: String,
emailChangeOTPExpires: Date,
tempEmail: String,
authProvider: {
    type: String,
    enum: ['local', 'google'],
    default: 'local'},
  resetToken: String,
  resetTokenExpiry: Date,

 // 🔐 Email change flow
  tempEmail: {
    type: String
  },
  emailChangeOTP: {
    type: String
  },
  emailChangeOTPExpires: {
    type: Date
  }},
    
 { timestamps: true });

export default mongoose.model('User', userSchema);


