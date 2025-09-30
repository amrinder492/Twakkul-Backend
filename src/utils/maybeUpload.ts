// const cloudinary = require('cloudinary').v2;
// const { CLOUDINARY_URL } = require('../constants');
// const uploadOnCloud = require("./cloudinary");

import cloudinary from 'cloudinary'
import { CLOUDINARY_URL } from "../constants.js";
import uploadOnCloud from './cloudSdk.js';


cloudinary.v2.config({ cloudinary_url: CLOUDINARY_URL});

const maybeUpload = async (filePath: string, fallback: string) => {
    console.log('filePath-----', filePath)
    console.log('fallback-----', fallback)
  try {
    if (!filePath || filePath === null || filePath === undefined || filePath === '') {
      return fallback;
    };
    if (filePath){
      if(fallback && fallback.includes('res.cloudinary.com')){
        const publicId = (fallback.split('/').pop() as string).split('.')[0]
        await cloudinary.v2.uploader.destroy(publicId)
      }
    return await uploadOnCloud(filePath);
    };
  } catch (error) {
    console.error('Error in maybeUpload:', error);
    return fallback;
  }
};

export default maybeUpload;