import { UserModel } from "../models/user";
import { Token } from "../utils/jwt";

export const AuthController = {
  async register(req: Request) {
    try {
      const { username, password } = await req.json();
      const hash = await Bun.password.hash(password);
      UserModel.create(username, hash);
      return Response.json({ success: true }, { status: 201 });
    } catch (e) {
      return Response.json({ error: "User exists" }, { status: 400 });
    }
  },

  async login(req: Request) {
    try {
      const { username, password } = await req.json();
      const user = UserModel.findByUsername(username);

      if (user && await Bun.password.verify(password, user.password_hash)) {
        const accessToken = await Token.sign({ id: user.id, username: user.username, role: user.role });
        return Response.json({ token: accessToken });
      }
      return Response.json({ error: "Invalid credentials" }, { status: 401 });
    } catch (e) {
      return Response.json({ error: "Login failed" }, { status: 500 });
    }
  },

  async logout(req: Request) {
    const authHeader = req.headers.get("Authorization");
    if (authHeader?.startsWith("Bearer ")) {
      const token = authHeader.split(" ")[1];
      UserModel.blockToken(token);
    }
    return Response.json({ message: "Logged out" });
  }
};
