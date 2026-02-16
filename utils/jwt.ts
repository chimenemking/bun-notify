import { SignJWT, jwtVerify } from "jose";

// Loaded from your .env file
const SECRET = new TextEncoder().encode(process.env.JWT_SECRET || "notify_secret_2026_safe");

export const Token = {
  /**
   * Signs the identity card for the user.
   * Project 3 Payload: { id, username, role }
   */
  async sign(payload: any, expiresIn: string = "2h") {
    return await new SignJWT(payload)
      .setProtectedHeader({ alg: "HS256" })
      .setIssuedAt()
      .setExpirationTime(expiresIn)
      .sign(SECRET);
  },

  /**
   * The Security Guard's Magnifying Glass.
   * Verifies if the token is real, unexpired, and untampered.
   */
  async verify(token: string) {
    try {
      const { payload } = await jwtVerify(token, SECRET);
      return payload; // Returns the user data (id, username, role)
    } catch (error) {
      // If expired or fake, return null so Middleware blocks access
      return null;
    }
  }
};
