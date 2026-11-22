import type { NextFunction, Request, Response } from "express";
import { AppError } from "../types/appError.js";

const errorHandler = (err: Error, req: Request, res: Response, next: NextFunction) => {

    if (err instanceof AppError) {
        console.log(err)
        return res.status(err.code).json({
            "message": err.message
        });
    }

    if ((err as NodeJS.ErrnoException).code === "ECONNREFUSED") {
        console.log(err)
        return res.status(503).json({
            "message": "Email service is temporarily unavailable"
        });
    }

    console.log(err)
    res.status(500).json({ message: "Internal Server Error" });

}

export default errorHandler;