const errorHandler = (err, req, res, next) => {
  console.error("❌", err.message);

  let status  = err.statusCode || 500;
  let message = err.message    || "Internal server error";

  if (err.name === "ValidationError")
    message = Object.values(err.errors).map((e) => e.message).join(", ");

  if (err.code === 11000) {
    status  = 409;
    const field = Object.keys(err.keyValue)[0];
    message = `${field.charAt(0).toUpperCase() + field.slice(1)} already exists`;
  }

  if (err.name === "CastError")      { status = 400; message = "Invalid ID"; }
  if (err.name === "JsonWebTokenError") { status = 401; message = "Invalid token"; }
  if (err.name === "TokenExpiredError") { status = 401; message = "Token expired, please login again"; }

  res.status(status).json({ success: false, message });
};

const notFound = (req, res) =>
  res.status(404).json({ success: false, message: `Route ${req.method} ${req.originalUrl} not found` });

module.exports = { errorHandler, notFound };
