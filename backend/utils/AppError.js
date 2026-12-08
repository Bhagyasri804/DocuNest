class AppError extends Error {
    constructor(message, statusCode = 500, isOperational = true) {
        super(message);

        this.name = "AppError";
        this.statusCode = Number.isInteger(statusCode) && statusCode >= 400 && statusCode <= 599 ? statusCode : 500;
        this.isOperational = isOperational;

        Error.captureStackTrace?.(this, this.constructor);
    }
}

module.exports = AppError;
