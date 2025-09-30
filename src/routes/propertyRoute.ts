// const { Router } = require("express");
// const { registerProperty, getAllProperty, updateProperty, findByIdProperty } = require("../controllers/peopertyController");
// const upload = require("../middlewares/multerMiddleware");

import { Router } from "express";
import upload from "../middlewares/multerMiddleware.js";
import { findByIdProperty, findPropertyByUserId, getAllProperty, registerProperty, updateProperty } from "../controllers/propertyController.js";
import verifyJWT from "../middlewares/checkJWTMiddleware.js";



const propertyRouter = Router();

//  protected routes
propertyRouter.route('/create').post(
    verifyJWT,
    upload.fields([
        { name: 'reraApproval', maxCount: 1 },
        { name: 'buildingPermit', maxCount: 1 },
        { name: 'overview', maxCount: 1 },
        { name: 'mainImage1', maxCount: 1 },
        { name: 'mainImage2', maxCount: 1 },
        { name: 'amenities', maxCount: 2 },
        { name: 'lobby', maxCount: 2 },
        { name: 'exterior', maxCount: 2 },
        { name: 'outdoor', maxCount: 2 },
        { name: 'recreation', maxCount: 2 },
        { name: 'unitInterior', maxCount: 2 },
    ])
    , registerProperty)

propertyRouter.route('/update/:id').post(
    verifyJWT,
    upload.fields([
        { name: 'reraApproval', maxCount: 1 },
        { name: 'buildingPermit', maxCount: 1 },
        { name: 'overview', maxCount: 1 },
        { name: 'mainImage1', maxCount: 1 },
        { name: 'mainImage2', maxCount: 1 },
        { name: 'amenities', maxCount: 1 },
        { name: 'amenities2', maxCount: 1 },
        { name: 'lobby', maxCount: 1 },
        { name: 'lobby2', maxCount: 1 },
        { name: 'exterior', maxCount: 1 },
        { name: 'exterior2', maxCount: 1 },
        { name: 'outdoor', maxCount: 1 },
        { name: 'outdoor2', maxCount: 1 },
        { name: 'recreation', maxCount: 1 },
        { name: 'recreation2', maxCount: 1 },
        { name: 'unitInterior', maxCount: 1 },
        { name: 'unitInterior2', maxCount: 1 },
    ])
    , updateProperty)


// non protected routes
propertyRouter.route('/getAll').get(getAllProperty) 
// URL - /api/v1/property/getAll?page=1&limit=10&type=Apartment&ownershipStatus=Freehold&emirate=Dubai
 

propertyRouter.route('/:propertyId').get(findByIdProperty)

propertyRouter.route('/user-id/:userId').get(findPropertyByUserId)



export default propertyRouter;