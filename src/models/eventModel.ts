import mongoose from "mongoose";


const EventSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null
    },
    targetPropertyId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Property',
        required: true
    },
    // date: {
    //     type: Date,
    //     default: Date.now
    // },
    isPaid: {
        type: Boolean,
        default: false
    },
    eventType: {
        type: String,
        enum: ['impression', 'click'],
        default: 'impression'
    },
},
    {
        timestamps: true
    });

EventSchema.index({userId: 1, eventType: 1, targetPropertyId: 1, date: 1})

const Event = mongoose.model('Event', EventSchema)

export default Event;