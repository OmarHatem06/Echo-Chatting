export const GlobalErrorHandler = async (error, req, res, next) => {
  const status = error.status ?? 500;
  return res.status(status).json({
    message: error.message,
    stack: error.stack,
    status: status,
  });
};
