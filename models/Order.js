const mongoose = require('mongoose');
const { Schema } = mongoose;

const orderSchema = new Schema(
    {
        user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
        items: [
            {
                product: { type: Schema.Types.ObjectId, ref: 'Product' },
                name: String,
                price: Number,
                quantity: Number
            }
        ],
        totalAmount: { type: Number, required: true, min: 0 },
        status: { type: String, enum: ['Pending', 'Confirmed', 'Cancelled'], default: 'Pending' },
        paymentStatus: { type: String, enum: ['Pending', 'Paid', 'Failed'], default: 'Pending' },
        razorpayOrderId: { type: String, unique: true, sparse: true },
        razorpayPaymentId: String
    },
    { timestamps: true }
);

module.exports = mongoose.model('Order', orderSchema);
