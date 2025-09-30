import mongoose, { ObjectId } from "mongoose";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { ACCESS_TOKEN_EXPIRY, ACCESS_TOKEN_SECRET, mainCountryListEnum, REFRESH_TOKEN_EXPIRY, REFRESH_TOKEN_SECRET } from "../constants.js";
import { Currency } from "../types.js";



const UserSchema = new mongoose.Schema({
    fullName: {
        type: String,
        required: [true, 'fullName is Required'],
        trim: true,
        // index:true
    },
    email: {
        type: String,
        required: [true, 'Email is Required'],
        unique: true,
        trim: true,
        lowercase: true,
    },
    password: {
        type: String,
        required: [true, 'Password is Required'],
        select: false
    },
    phone_number: {
        type: Number,
        default: null,
    },
    address: {
        houseNo: String,
        buildingName: String,
        community: String,
        postCode: String,
        floor: String,
        street: String,
        country: mainCountryListEnum,
    },
    about: {
        type: String,
        default: null
    },
    website: {
        type: String,
        default: null
    },
    referral_code: {
        type: String,
        unique: true
    },
    referred_by: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null
    },
    total_credits: {
        type: Number,
        default: 0
    },
    earned_credit_history: [{
        credit_id: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Credit',
            default: null
        },
    }],
    referrals: [{
        user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
        referral_commission: { type: Number, default: 0 },
        referral_credit: { type: Number, default: 0 },
        date: { type: Date, default: Date.now }
    }],
    total_commission: {
        type: Number,
        default: 0
    },
    earned_commission_history: [{
        commission_id: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Commission',
            default: null
        },
    }],
    share_referral_link: [{
        link_id: String,
        url: String,
        date: { type: Date, default: Date.now },
        user_from_this_link: [{
            user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
            date: { type: Date, default: Date.now }
        }]
    }],
    wallet: [{
        type: Number,
        default: 0
    }],
    role: {
        type: String,
        required: true,
        enum: ["Individual Investor", "Property Developer", "Real Estate Executive", "Real Estate Brokerage"]
    },
    is_active_ac: {
        type: Boolean,
        default: true
    },
    is_verified: {
        type: Boolean,
        default: false
    },
    avatar: {
        type: String   // cloudinary URL    
    },
    coverImage: {
        type: String   // cloudinary URL    
    },
    language: {
        type: String,
        default: 'english'
    },
    currency: {
        type: String,
        default: Currency.AED,
        enum: Currency
    },
    distance: {
        type: String,
        default: 'metric',
        enum: ['metric', 'imperial']
    },
    size: {
        type: String,
        default: 'Square Metres (SQM)',
        enum: ['Square Metres (SQM)', 'Square Feet (SQF)']
    },
    password_verification_code: {
        type: String
    },
    otp: {
        type: String
    },
    otp_expires: {
        type: String
    },
    verification: {
        id_proof: {
            type: String,
            required: true,
            unique: true
        },
        doc_image: {
            front: { type: String },
            back: { type: String },
            main: { type: String },

        },
    },
    fav_property: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Property'
    }],
    created_property: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Property'
    }],
    book_property: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Property'
    }],
    purchased_property: [{
        Property_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Property' },
        property_price: { type: Number, default: 0 },
        purchase_date: { type: Date, default: Date.now },
    }],
    enquired_property: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Property'
    }],
    // inventory: [{
    //     type: mongoose.Schema.Types.ObjectId,
    //     ref: 'Property'
    // }],
    login_history: [{   // pending
        session_id: String,
        ip: { type: String },
        os: { type: String },
        browser: { type: String },
        location: { type: String },
        refresh_token: { type: String },
        time: { type: Date, default: Date.now },
        // default: null
    }],
},
    {
        timestamps: true
    })

UserSchema.pre("save", async function (next) {
    if (!this.isModified('password')) return next();

    this.password = await bcrypt.hash(this.password, 10)
    next();
})

UserSchema.methods.isPasswordCorrect = async function (password: string) {
    return await bcrypt.compare(password, this.password)
}

UserSchema.methods.generateAccessToken = function (session_id: string): any {
    if (!ACCESS_TOKEN_SECRET || !ACCESS_TOKEN_EXPIRY) return null
    const payload: Record<string, string> = {
        _id: this._id.toString(),
        email: this.email,
        fullName: this.fullName,
        role: this.role,
        session_id: session_id.toString()
    }
    return jwt.sign(payload, ACCESS_TOKEN_SECRET as string, { expiresIn: ACCESS_TOKEN_EXPIRY as jwt.SignOptions["expiresIn"] },
    )
}

UserSchema.methods.generateRefreshToken = function () {
    return jwt.sign(
        {
            _id: this._id as ObjectId
        },
        REFRESH_TOKEN_SECRET,
        {
            expiresIn: REFRESH_TOKEN_EXPIRY as jwt.SignOptions['expiresIn']
        }
    )
}

const User = mongoose.model('User', UserSchema)

export default User