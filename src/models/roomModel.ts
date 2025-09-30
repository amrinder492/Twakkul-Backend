import mongoose from 'mongoose';

const roomSchema = new mongoose.Schema({
    members: [{
        type: mongoose.Types.ObjectId,
        ref: 'User',
        required: true
    }],
    messages: [{
        type: mongoose.Types.ObjectId,
        ref: 'ChatMessage',
        default: null
    }]
}, {
    timestamps: true
});

roomSchema.index({ members: 1 })

const ChatRoom = mongoose.model('ChatRoom', roomSchema);
export default ChatRoom;
