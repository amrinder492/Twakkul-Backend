import mongoose from "mongoose";


const PropertyTransactionSchema = new mongoose.Schema({
    buyer_userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    seller_userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    property_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Property',
        required: true,
    },
    amount: {
        type: Number,
        default: 0
    },
    description: {
        type: String,
        default: '',
    },
}, {
    timestamps: true
});

const PropertyTransaction = mongoose.model('Transaction', PropertyTransactionSchema)

export default PropertyTransaction;