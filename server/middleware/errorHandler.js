export const notFound = (req, res) => {
  res.status(404).json({ message: `Route not found: ${req.originalUrl}` });
};

const errorHandler = (err, req, res, next) => {
  let statusCode = res.statusCode && res.statusCode !== 200 ? res.statusCode : 500;
  let message = err.message;

  if (err.statusCode) statusCode = err.statusCode;

  if (err.name === "ValidationError") {
    statusCode = 400;
    message = Object.values(err.errors).map((e) => e.message).join(", ");
  }
  if (err.name === "CastError") {
    statusCode = 400;
    message = "Invalid id";
  }
  if (err.code === 11000) {
    statusCode = 400;
    message = "Duplicate value";
  }
  if (err.name === "MulterError") statusCode = 400;

  res.status(statusCode).json({ message });
};

export default errorHandler;