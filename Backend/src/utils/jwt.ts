
import jwt, { type Secret } from "jsonwebtoken";

const JWT_SECRET: Secret = process.env.JWT_SECRET || (() => {
  throw new Error("JWT_SECRET is missing from environment variables");
})();

export function generateToken(user: {
  id: string;
  role: string;
}) {
  return jwt.sign(
    {
      userId: user.id,
      role: user.role
    },
    JWT_SECRET,
    {
      expiresIn: "1d"
    }
  );
}
