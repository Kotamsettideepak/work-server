import { User } from "../models/User.js";

export const requireAuth = async (request, response, next) => {
  try {
    const userId = request.headers["x-user-id"];

    if (!userId || typeof userId !== "string") {
      response.status(401).json({ message: "User context is required" });
      return;
    }

    const user = await User.findById(userId);

    if (!user) {
      response.status(401).json({ message: "User not found" });
      return;
    }

    request.user = user;
    next();
  } catch (_error) {
    response.status(401).json({ message: "Invalid user context" });
  }
};
