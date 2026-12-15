import { findById } from "../models/userModel.js";
import { AppError } from "../utils/AppError.js";

export function authorize(...roles) {
  return async function roleAuthorization(req, res, next) {
    try {
      const user = req.user ?? (await findById(req.userId));
      if (!user) {
        throw new AppError("User no longer exists", 401);
      }
      if (!roles.includes(user.role)) {
        throw new AppError("You do not have permission to perform this action", 403);
      }
      req.user = user;
      next();
    } catch (error) {
      next(error);
    }
  };
}
