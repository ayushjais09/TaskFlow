export const sendSuccess = (res, data = {}, message = "Success", statusCode = 200) => {
  return res.status(statusCode).json({
    success: true,
    data,
    message
  });
};

export const sendError = (res, error = "Something went wrong", details = [], statusCode = 500) => {
  return res.status(statusCode).json({
    success: false,
    error,
    details
  });
};
