import mongoose from "mongoose";


const CreditSchema = new mongoose.Schema({
    from_userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    to_userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    type: {
        type: String,
        enum: ['by_referral', 'by_purchase'],
        default: 'by_referral'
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

CreditSchema.index({ from_userId: 1, to_userId: 1, createdAt: -1 })

const Credit = mongoose.model('Credit', CreditSchema)
export default Credit;