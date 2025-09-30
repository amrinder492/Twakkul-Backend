// const { Schema } = require('mongoose');
// const mongoose = require('mongoose')
// const mongooseAggregatePaginate = require('mongoose-aggregate-paginate-v2')

import mongoose, { Schema } from "mongoose";
import mongooseAggregatePaginate from "mongoose-aggregate-paginate-v2";

const PropertyStatusEnum = [
    "Pre-Launch (EOI)",
    // "Launched / Selling",
    "Design Development",
    "Under Construction",
    "Completed"
];
const propertyTypeEnum = [
    "Apartment Building",
    "Residential Community",
    "Villa Community",
    "Single Villa",
    "Single Apartment",
];
const emirateEnum = [
    "Abu Dhabi",
    "Dubai",
    "Sharjah",
    "Ajman",
    "Ras Al Khaimah",
    "Umm Al Quwain",
    "Fujairah",
];

const PropertySchema = new mongoose.Schema({
    userId: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: [true, "User ID is required."]
    },
    inventory: [{
        type: Schema.Types.ObjectId,
        ref: "Inventory",
        default: null,
    }],
    soldUnits: [{
        inventoryId: {
            type: Schema.Types.ObjectId,
            ref: "Inventory",
            // default: null,
        },
        buyerId: {
            type: Schema.Types.ObjectId,
            ref: "Inventory",
            // default: null,
        },
        buyer_country:{
            type: String,
            required: [true, 'Buyer country is required.']
        },
        quantity: {
            type: Number,
            default: 1
        },
        price: {
            type: Number,
            default: null
        },
        date: {
            type: Date,
            default: Date.now
        },
    }],
    legal: {
        currentStatus: {
            type: String,
            enum: PropertyStatusEnum,
            required: true
        },
        constructionStartDate: String,
        constructionEndDate: String,
        handoverDate: String,
        occupancyStatus: {
            type: String,
            enum: ["Off Plan", "Ready"],
            required: true
        },
        ownershipStatus: {
            type: String,
            enum: ["Freehold", "Leasehold"],
            required: true
        },
        propertyType: {
            type: String,
            enum: propertyTypeEnum,
            required: true
        },
        reraApproval: {
            title: {
                type: String,
                required: true
            },
            file: {
                type: String,
                required: true
            },
        },
        buildingPermit: {
            title: {
                type: String,
                required: true
            },
            file: {
                type: String,
                required: true
            },
        },
    },
    property: {
        name: {
            type: String,
            required: true
        },
        description: {
            type: String,
            required: true
        },
        totalFloors: {
            type: String,
            required: true
        },
    },
    location: {
        emirate: {
            type: String,
            enum: emirateEnum,
            required: true
        },
        community: {                   // pending this one
            type: String,
            required: true
        },
        buildingName: {
            type: String,
            required: true
        },
        makaniNumber: {
            type: String,
            required: true
        },
        plotNumber: {
            type: String,
            required: true
        },
        streetName: {
            type: String,
            required: true
        },
        mapLocation: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'MapLocation',
            default: null
        },
    },
    amenities: {
        general: [{
            type: String
        }],
        recreational: [{
            type: String
        }],
        sports: [{
            type: String
        }],
        ShoppingAndFood: [{
            type: String
        }],
        work: [{
            type: String
        }],
        other: [{
            type: String
        }],
    },
    gallery: {
        mainImage1: {
            type: String
        },
        mainImage2: {
            type: String
        },
        overview: {
            type: String
        },
        amenities: [{
            type: String
        }],
        exterior: [{
            type: String
        }],
        lobby: [{
            type: String
        }],
        outdoor: [{
            type: String
        }],
        recreation: [{
            type: String
        }],
        unitInterior: [{
            type: String
        }],
    },

},
    {
        timestamps: true
    })


PropertySchema.plugin(mongooseAggregatePaginate)

const Property = mongoose.model('Property', PropertySchema)

export default Property