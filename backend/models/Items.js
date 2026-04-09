const mongoose = require('mongoose');
// items schema
const itemsSchema = new mongoose.Schema({
    itemsName: {
        type: String,
        required: true,
        unique: true
    },
    itemsDescription: {
        type: String,
        required: true
    },
    itemsPrice: {
        type: Number,
        required: true,
        min: 0
    },
    available: {
        type: Boolean,
        default: true
    },
    image: {
        type: String,
        default: null
    },
    imageId: {
        type: String,
        default: null
    },
    category: {
        type: String,
        enum: ['Burgers', 'Pizza', 'Salads', 'Mexican', 'Japanese', 'Italian', 'Seafood', 'Desserts'],
        default: 'Burgers'
    }
},
{
    timestamps: true
});

module.exports = mongoose.model('Items', itemsSchema);
