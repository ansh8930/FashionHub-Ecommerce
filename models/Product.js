const mongoose = require('mongoose');
const { Schema } = mongoose;

const productSchema = new Schema(
    {
        name: { type: String, required: true, trim: true },
        description: { type: String, default: '' },
        price: { type: Number, required: true, min: 0 },
        stock: { type: Number, required: true, min: 0 },
        brand: { type: String, default: 'FashionHub' },
        category: { type: String, default: '' },
        mrp: { type: Number, min: 0, default: 0 },
        imageUrl: { type: String, default: '' }
    },
    { timestamps: true }
);

module.exports = mongoose.model('Product', productSchema);
