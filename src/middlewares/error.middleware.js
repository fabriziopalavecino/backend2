export const errorHandler = (err, req, res, next) => {
    console.error(err);

    const statusCode = err.statusCode || 500;

    return res.status(statusCode).json({
        status: "error",
        message: statusCode === 500
            ? "Error interno del servidor"
            : err.message
    });
}
