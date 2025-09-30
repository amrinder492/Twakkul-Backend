import mongoose from "mongoose";


const MapLocationSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    propertyId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Property',
        required: true
    },
    image: {
        type: String,
    },
    title: {
        type: String,
        required: true,
    },
    description: {
        type: String,
        // required: true,
    },
    latitute: {
        type: Number,
        required: true,
    },
    longitute: {
        type: Number,
        required: true,
    },
},{
    timestamps: true
});

const MapLocation = mongoose.model('MapLocation', MapLocationSchema);

export default MapLocation;