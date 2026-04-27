import { OAuth2Client } from "google-auth-library";

import { User } from "../models/User.js";

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const buildUserPayload = (user) => ({
  id: user._id,
  googleId: user.googleId,
  name: user.name,
  email: user.email,
  avatarUrl: user.avatarUrl,
  role: user.role,
  team: user.team,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

export const googleAuth = async (request, response, next) => {
  try {
    if (!process.env.GOOGLE_CLIENT_ID) {
      response.status(500).json({
        message: "Server Google OAuth is not configured. Add GOOGLE_CLIENT_ID in work-server/.env",
      });
      return;
    }

    const { credential, role = "", team = "" } = request.body;

    if (!credential) {
      response.status(400).json({ message: "Google credential is required" });
      return;
    }

    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();

    if (!payload?.sub || !payload.email) {
      response.status(400).json({ message: "Invalid Google token payload" });
      return;
    }

    const user = await User.findOneAndUpdate(
      { googleId: payload.sub },
      {
        googleId: payload.sub,
        email: payload.email,
        name: payload.name || payload.email,
        avatarUrl: payload.picture || "",
        role,
        team,
      },
      {
        new: true,
        upsert: true,
        setDefaultsOnInsert: true,
      },
    );

    response.json({ user: buildUserPayload(user) });
  } catch (error) {
    if (error instanceof Error) {
      response.status(401).json({
        message: error.message.includes("Wrong recipient")
          ? "Google client ID mismatch between frontend and backend"
          : error.message,
      });
      return;
    }

    next(error);
  }
};

export const getCurrentUser = async (request, response) => {
  response.json({
    user: buildUserPayload(request.user),
  });
};
