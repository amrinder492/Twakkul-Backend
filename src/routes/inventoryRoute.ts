// const {Router} = require('express')
// const upload = require('../middlewares/multerMiddleware')
// const verifyJWT = require('../middlewares/checkJWTMiddleware')
// const { createInventory } = require('../controllers/inventoryController')

import { Router } from "express";
import verifyJWT from "../middlewares/checkJWTMiddleware.js";
import upload from "../middlewares/multerMiddleware.js";
import { createInventory, getAllInventory, getInventoryById, updateInventory } from "../controllers/inventoryController.js";

const inventoryRouter = Router()

inventoryRouter.route('/create').post(
    verifyJWT,
    upload.fields([ 
        { name: 'floorPlan', maxCount: 1 },
        { name: 'threeDVeiw', maxCount: 1 },
    ]),
    createInventory
);

inventoryRouter.route('/update/:id').post(
    verifyJWT,
    upload.fields([ 
        { name: 'floorPlan', maxCount: 1 },
        { name: 'threeDVeiw', maxCount: 1 },
    ]),
    updateInventory
);

inventoryRouter.route('/getAll/:propertyId').get( getAllInventory );

inventoryRouter.route('/:inventoryId').get( getInventoryById );



export default inventoryRouter