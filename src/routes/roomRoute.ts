import { Router } from "express";
import verifyJWT from "../middlewares/checkJWTMiddleware.js";
import { createRoom, getRoomWithMessages } from "../controllers/roomController.js";


const roomRouter = Router()

roomRouter.route('/create').post(verifyJWT, createRoom)

roomRouter.route('/get-room-with-messages/:roomId').get(verifyJWT, getRoomWithMessages )

// roomRouter.route('/get-room-with-messages/:roomId').get(verifyJWT, getRoomWithMessages )


export default roomRouter;