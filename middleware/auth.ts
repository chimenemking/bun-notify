import { Token } from "../utils/jwt";
import { UserModel } from "../models/user";

export const authMiddleware = async (req: Request) => {
  const authHeader = req.headers.get("Authorization");
  
  if (!authHeader || !authHeader.startsWith("Bearer ")) return null;

  // Extract the second element (the actual JWT)
  const token = authHeader.split(" ")[1];

  if (UserModel.isTokenBlocked(token)) return null;

  const payload = await Token.verify(token);
  return payload; 
};

export const isAdmin = (user: any): boolean => user && user.role === 'admin';
