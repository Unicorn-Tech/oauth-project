module.exports = (err, req, res, next) => {
  // Default values
  let statusCode = err.statusCode || 500;
  let message = err.message || "Internal Server Error";

  // Handle known errors (example: Axios / OAuth errors)
  if (err.response) {
    statusCode = err.response.status || 500;
    message = err.response.data?.error_description ||
              err.response.data?.error ||
              message;
  }

  // Log error (in production use logger like Winston/Pino)
  console.error("ERROR:", {
    message: err.message,
    stack: err.stack,
    statusCode,
  });

  // Send response
  res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === "development" && {
      stack: err.stack,
    }),
  });
};
