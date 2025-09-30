import mongoose from "mongoose";


const CommissionSchema = new mongoose.Schema({
    main_userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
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
    property_transaction_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'PropertyTransaction',
        required: true,
    },
    amount: {
        type: Number,
        default: 0
    },
    level: {
        type: Number,
        default: 1
    },
    description: {
        type: String,
        default: '',
    },
}, {
    timestamps: true
});

CommissionSchema.index({ from_userId: 1, to_userId: 1, createdAt: -1 })


const Commission = mongoose.model('Commission', CommissionSchema)
export default Commission;