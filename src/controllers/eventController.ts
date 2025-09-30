import Event from "../models/eventModel.js";
import ApiError from "../utils/apiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";


const eventCreate = asyncHandler(async (req, res) => {
    const { userId, targetPropertyId, isPaid, eventType } = req.body;
    if (!targetPropertyId || typeof isPaid === 'undefined' || !eventType) {
        return res.status(400).json(new ApiError(400, ""));
    };

    // Validate event type
    const validEventTypes = ["impression", "click"];
    if (!validEventTypes.includes(eventType)) {
        return res.status(400).json(new ApiError(400, ""));
    };

    const event = await Event.create({
        userId,
        targetPropertyId,
        isPaid,
        eventType
    });

    if (!event) return res.status(400).json(new ApiError(400, ""));

    return res.status(201).json(new ApiResponse(201, {}, ""))
});

const getByUserId = asyncHandler(async (req, res) => {
    const { userId } = req.params
    const { eventType, isPaid, targetPropertyId, startDate, endDate } = req.query

    if (!userId) return res.status(400).json(new ApiError(400, "User Id required"));

    const filter: { [key: string]: any } = { userId };

    if (eventType) filter.eventType = eventType;
    if (typeof isPaid !== "undefined") filter.isPaid = isPaid === "true"; // convert string to boolean
    if (targetPropertyId) filter.targetPropertyId = targetPropertyId;

    //  Handle date range filtering
    if (startDate || endDate) {
        filter.date = {};
        if (startDate) filter.date.$gte = new Date(startDate as string);
        if (endDate) filter.date.$lte = new Date(endDate as string);
    }

    // const events = await Event.find(filter).sort({date:-1})
    const events = await Event.aggregate([
        {
            $match: filter
        },
        {
            $group: {
                '_id': {
                    $dateToString: {
                        format: "%b",      // short month name e.g. Jan, Feb, etc.
                        date: "$date",
                    },
                },
                'count': { $sum: 1 }
            }
        },
        {
            $sort: { _id: 1 }
        }
    ]);

    if (!events.length) return res.status(400).json(new ApiError(400, "No events found for the given criteria."));

    return res.status(200).json(new ApiResponse(200, events, "Events fetched successfully"))

});

const getByPropertyId = asyncHandler(async (req, res) => {
    const { targetPropertyId } = req.params
    const { eventType, isPaid, userId, startDate, endDate } = req.query

    if (!targetPropertyId) return res.status(400).json(new ApiError(400, "Property Id required"));

    const filter: { [key: string]: any } = { targetPropertyId };

    if (eventType) filter.eventType = eventType;
    if (typeof isPaid !== "undefined") filter.isPaid = isPaid === "true"; // convert string to boolean
    if (userId) filter.userId = userId;

    //  Handle date range filtering
    if (startDate || endDate) {
        filter.date = {};
        if (startDate) filter.date.$gte = new Date(startDate as string);
        if (endDate) filter.date.$lte = new Date(endDate as string);
    }

    const events = await Event.aggregate([
        {
            $match: filter
        },
        {
            $group: {
                '_id': {
                    $dateToString: {
                        format: "%b",      // short month name e.g. Jan, Feb, etc.
                        date: "$date",
                    },
                },
                'count': { $sum: 1 }
            }
        },
        {
            $sort: { _id: 1 }
        }
    ]);

    if (!events.length) return res.status(400).json(new ApiError(400, "No events found for the given criteria."));

    return res.status(200).json(new ApiResponse(200, events, "Events fetched successfully"))

});


export { eventCreate, getByUserId, getByPropertyId }