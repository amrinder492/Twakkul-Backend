import mongoose from "mongoose";

const MessageSchema = new mongoose.Schema({
    roomId: {
        type: mongoose.Types.ObjectId,
        ref: 'ChatRoom',
        required: true
    },
    sender: {
        type: mongoose.Types.ObjectId,
        ref: 'User',
        required: true
    },
    message: {
        type: String,
        required: true
    },
},{
    timestamps: true
});

MessageSchema.index({ sender: 1, roomId: 1, createdAt: -1 })

const ChatMessage = mongoose.model('ChatMessage', MessageSchema);
export default ChatMessage;
