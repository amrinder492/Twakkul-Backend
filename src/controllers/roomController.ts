import mongoose from "mongoose";
import ChatRoom from "../models/roomModel.js";
import ApiError from "../utils/apiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";



// Create Room
const createRoom = asyncHandler(async (req, res) => {
    const { members } = req.body;

    if (!members || members.length < 2) {
        return res.status(400).json(new ApiError(400, "At least two members are required to create a room."));
    };

    const existing = await ChatRoom.findOne({ members: { $all: members, $size: members.length } })
        .populate({
            path: 'members',
        })
        .populate({
            path: 'messages',
            populate: { path: 'sender' },
            options: {
                sort: { createdAt: -1 },
                //  limit: 100
            } // latest 100 messages
        });

    if (existing) {
        return res.status(200).json(new ApiResponse(200, { roomId: existing._id }, "Room already exists"));
    };

    const room = await ChatRoom.create({ members });

    return res.status(201).json(new ApiResponse(201, room, "Room successfully created"));
});

// Get Room with messages
const getRoomWithMessages = asyncHandler(async (req, res) => {
    const { roomId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(roomId)) {
        return res.status(400).json(new ApiError(400, "Invalid room ID"));
    };

    const room = await ChatRoom.findById(roomId)
        .populate({
            path: 'members',
        })
        .populate({
            path: 'messages',
            populate: { path: 'sender' },
            options: {
                sort: { createdAt: -1 },
                //  limit: 100
            } // latest 100 messages
        });

    if (!room) {
        return res.status(404).json(new ApiError(404, "Room not found"));
    }

    return res.status(200).json(new ApiResponse(200, room, "Room with messages retrieved successfully"));
});

export { createRoom, getRoomWithMessages };