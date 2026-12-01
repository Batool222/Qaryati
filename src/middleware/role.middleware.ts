
import { Response, NextFunction } from "express";
import { AuthRequest } from "./auth.middleware";

type Role = "ADMIN" | "EDITOR" | "VIEWER";

export const authorize = (...allowedRoles: Role[]) => {
  return (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Authentication required"
      });
      return;
    }

    if (!allowedRoles.includes(req.user.role as Role)) {
      res.status(403).json({
        success: false,
        message: "You do not have permission"
      });
      return;
    }

    next();
  };
};
