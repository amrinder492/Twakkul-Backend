
// const asyncHandler= (fn)=> async (req, res, next) => {
//     try {
//         return await fn(req, res, next)
//     } catch (error) {
//         res.status(error.status || 500).json({
//             success : false,
//             message: error.message
//         })
//     }
// }

import { NextFunction, Request, Response } from "express"


const asyncHandler = (requestHandler: (req:Request, res: Response, next: NextFunction)=> void) => {
    return (req:Request, res: Response, next: NextFunction) => {
        Promise.resolve(requestHandler(req, res, next)).catch((err) => {
            console.log("error", err)
            next(err)
        })
    }
}


export default asyncHandler