import { Router } from "express";
import { eventCreate, getByPropertyId, getByUserId } from "../controllers/eventController.js";
import verifyJWT from "../middlewares/checkJWTMiddleware.js";

const eventRouter = Router()

eventRouter.route('/create').post(eventCreate)

eventRouter.route('/get-by-userid/:userId').get(verifyJWT, getByUserId)
// url -- /:userId?eventType=click&isPaid=true&targetPropertyId=664fabc123&startDate=2024-01-01&endDate=2024-12-31

eventRouter.route('/get-by-propertyid/:targetPropertyId').get(verifyJWT, getByPropertyId)
// url -- /:targetPropertyId?eventType=click&isPaid=true&userId=664fabc123&startDate=2024-01-01&endDate=2024-12-31


export default eventRouter;