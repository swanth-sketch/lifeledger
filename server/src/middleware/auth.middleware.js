import { verifyToken } from "../utils/jwt.js";

export const authenticateUser = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    // Check whether the Authorization header exists
    if (!authHeader) {
      return res.status(401).json({
        message: "Authentication required.",
      });
    }

    // Expected format: Bearer <token>
    const [scheme, token] = authHeader.split(" ");

    if (scheme !== "Bearer" || !token) {
      return res.status(401).json({
        message: "Invalid authentication format.",
      });
    }

    // Verify the JWT
    const decodedToken = verifyToken(token);

    // Attach authenticated user's ID to the request
    req.userId = decodedToken.userId;

    next();
  } catch (error) {
    return res.status(401).json({
      message: "Invalid or expired authentication token.",
    });
  }
};