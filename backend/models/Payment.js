const mongoose = require('mongoose');
// payment schema
const paymentSchema = new mongoose.Schema({
    amountPaid: {
        type: Number,
        required: true,
        min: 0
    },
    paymentDate: {
        type: Date,
        default: Date.now,
        required: true
    },
    orderId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Order',
        required: true
    },
    method: {
        type: String,
        enum: ['card', 'cash', 'online', 'other'],
        default: 'online'
    },
    status: {
        type: String,
        enum: ['pending', 'completed', 'failed'],
        default: 'completed'
    }
},
{
    timestamps: true
});

module.exports = mongoose.model('Payment', paymentSchema);
