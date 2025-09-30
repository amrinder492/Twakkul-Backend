import mongoose from "mongoose";


const SubUserSchema = new mongoose.Schema({  // pending
    main_user_id:{
        type: String,
        required: true
    },
    main_user_email:{
        type: String,
        required: true
    },
    email:{
        type: String,
        required: true
    },
    password:{
        type: String,
        required: true
    },
    role_type:{
        type:String,
        required: true,
        enum: []
    },
    role:{
        documents: {
            view: {
                type: Boolean,
                default: false
            },
            create: {
                type: Boolean,
                default: false
            },
            delete: {
                type: Boolean,
                default: false
            },
            upload: {
                type: Boolean,
                default: false
            },
            print: {
                type: Boolean,
                default: false
            },
            internal_shares: {
                type: Boolean,
                default: false
            },
            external_shares_download: {
                type: Boolean,
                default: false
            },
            // print: {
            //     type: Boolean,
            //     default: false
            // },
            // print: {
            //     type: Boolean,
            //     default: false
            // },
        },
    },
},{
    timestamps: true
});

const SubUser = mongoose.model("SubUser", SubUserSchema);

export default SubUser;