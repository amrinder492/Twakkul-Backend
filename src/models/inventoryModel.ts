import mongoose from "mongoose";


const InventorySchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    propertyId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Property',
        required: true,
    },
    category: {
        type: String,
        required: true,
    },
    floors: {
        type: Number,
        required: true,
    },
    quantity: {
        type: Number,
        default: 1
    },
    bedrooms: {
        type: String,
        required: true,
    },
    maid: {
        type: String,
        required: true,
    },
    study: {
        type: String,
        required: true,
    },
    type: {
        type: String,
        required: true,
    },
    size:{
        internalArea: {
            type: String,
            required: true,
        },
        externalArea: {
            type: String,
        required: true,
        },
        totalArea: {
            type: String,
            required: true,
        },
    },
    unitprice: {
        type: String,
        required: true,
    },
    floorPlan: {
        type: String,
        required: true,
    },
    threeDVeiw: {
        type: String,
        default: null,
    },
    amenities: [{
        type: String,
        default: null,
    }],
},{
    timestamps: true
});

const Inventory = mongoose.model('Inventory', InventorySchema)
export default Inventory;