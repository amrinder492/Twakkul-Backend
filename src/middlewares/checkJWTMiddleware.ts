import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { UserType } from "../types.js";
import User from "../models/userModel.js";
import { ACCESS_TOKEN_SECRET } from "../constants.js";
import ApiError from "../utils/apiError.js";

// Extend Express Request interface to include 'user'
declare global {
  namespace Express {
    interface Request {
      user?: UserType;
    }
  }
}

const verifyJWT = async (req: Request,res: Response,next: NextFunction) =>  {
 try {
    const T = req.headers['authorization']
    // const j = req.headers['Authorization']
    console.log( 'req.headers', req.headers)
    console.log( 'token jwt---t', T)
    // console.log( 'token jwt---j', j)
    const token = (req.headers['authorization'] as string).split(' ')[1]
    
    if (!token) {
      res.status(401).json({ message: 'Access Denied.  Unauthorizated request' });
      return 
      }
      //  const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
      const decoded = jwt.verify(token, ACCESS_TOKEN_SECRET) as jwt.JwtPayload;
      console.log('decoded in jwt---------------------------', decoded)
      
      const user = await User.findById(decoded?._id).select("-refresh_token ")
      
      if(!user) {
        res.status(401).json(new ApiError(401,'Invalid Access Token'))
        return 
      }
        
        req.user = user;
        console.log('passed in jwt---------------------------')
        next()
        
      } catch (error) {
   console.log('not passed in jwt---------------------------', error)
   const errorMessage = (error instanceof Error) ? error.message : 'Invalid token';
   res.status(401).json(new ApiError(401, errorMessage ))
   return 
 } 
}

export default verifyJWT
