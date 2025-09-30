// const cloudinary = require('cloudinary').v2;
// const fs = require('fs');
// const { CLOUDINARY_URL } = require('../constants');

import cloudinary from 'cloudinary'
import fs from 'fs';
import { CLOUDINARY_URL } from "../constants.js";

cloudinary.v2.config({ cloudinary_url: CLOUDINARY_URL});

const uploadOnCloud = async (filePath: string) => {
    if (!filePath || filePath === null) return null
    
    try {
        // if (!filePath) return    'Please Provide File Path'

        // Upload file on cloudinary
        const response = await cloudinary.v2.uploader.upload(filePath, {
            resource_type: 'auto'
        })

        // file has been uploaded
        // console.log('file is uploaded on cloudinary',
        //     response.url);
           
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
            console.log(`Deleted file: ${filePath}`);
        }
        return response.url
    } catch (error) {
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
            console.log(`Deleted file: ${filePath}`);
        }
        // fs.unlinkSync(filePath) // remove file from serverwhich is temporary saved
        return null
    }
}

export default uploadOnCloud