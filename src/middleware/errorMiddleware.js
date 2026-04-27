export const notFoundHandler = (_request, response) => {
  response.status(404).json({ message: "Route not found" });
};

export const errorHandler = (error, _request, response, _next) => {
  console.error(error);

  response.status(response.statusCode >= 400 ? response.statusCode : 500).json({
    message: error.message || "Something went wrong",
  });
};
