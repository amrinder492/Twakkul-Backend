import { Request, Response, NextFunction } from "express";
import ApiResponse from "../utils/ApiResponse.js";
import ApiError from "../utils/apiError.js";

// export interface RolePermissions {
//   [section: string]: {
//     [action: string]: boolean;
//   };
// }

export function checkPermission(section: string, action: string) {  // testing pending
  return (req: Request, res: Response, next: NextFunction) => {
    const role = req.user?.role 

    if (!role || typeof role !== "object") {
      return res.status(404).json(new ApiError(404, "Role not found" ));
    };

    const hasPermission = role[section]?.[action];

    if (hasPermission) {
      return next();
    };

    return res.status(403).json(new ApiResponse(403, {}, `Permission denied for ${section}.${action}`));
  };
}
