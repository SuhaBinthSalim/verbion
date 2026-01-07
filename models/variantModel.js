// models/variantModel.js
import mongoose from 'mongoose';

const variantSchema = new mongoose.Schema({
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  variant_type: {
    type: String,
    enum: [
      'Hard_Cover',
      'TradePaperBack',
      'PremiumPaperBack',
      'Mass_MarketPaperBack',
      'ebook',
      'audio'
    ]
  },
  variant_price: Number,
  quantity: {
  type: Number,
  default: 0
},
ebook: {
  type: String,
  default: null
},
audio: {
  type: String,
  default: null
}

}, { timestamps: true });

export default mongoose.model('Variant', variantSchema);
