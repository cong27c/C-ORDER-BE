import jwt from "jsonwebtoken";

type TJwtPayload = {
  userId: string;
};

const JWT_ACCESS_EXPIRES_IN = "15m";
const JWT_REFRESH_EXPIRES_IN = "7d";
const JWT_VERIFY_EMAIL_EXPIRES_IN = "1d";
const JWT_RESET_PASSWORD_EXPIRES_IN = "1h";

export const jwtUtil = {
  // Access token
  signAccessToken(payload: TJwtPayload) {
    return jwt.sign(payload, process.env.JWT_SECRET!, {
      expiresIn: JWT_ACCESS_EXPIRES_IN,
    });
  },
  verifyAccessToken(token: string) {
    return jwt.verify(token, process.env.JWT_SECRET!) as TJwtPayload;
  },

  // Refresh token
  signRefreshToken(payload: TJwtPayload) {
    return jwt.sign(payload, process.env.JWT_REFRESH_SECRET!, {
      expiresIn: JWT_REFRESH_EXPIRES_IN,
    });
  },
  verifyRefreshToken(token: string) {
    return jwt.verify(token, process.env.JWT_REFRESH_SECRET!) as TJwtPayload;
  },

  // Email verification token
  signVerifyEmailToken(payload: TJwtPayload) {
    console.log(
      " process.env.JWT_EMAIL_SECRET!",
      process.env.JWT_EMAIL_SECRET!
    );
    return jwt.sign(payload, process.env.JWT_EMAIL_SECRET!, {
      expiresIn: JWT_VERIFY_EMAIL_EXPIRES_IN,
    });
  },
  verifyEmailToken(token: string) {
    try {
      return jwt.verify(token, process.env.JWT_EMAIL_SECRET!) as TJwtPayload;
    } catch {
      return null;
    }
  },

  // Reset password token
  signResetPasswordToken(payload: TJwtPayload) {
    return jwt.sign(payload, process.env.JWT_RESET_SECRET!, {
      expiresIn: JWT_RESET_PASSWORD_EXPIRES_IN,
    });
  },
  verifyResetPasswordToken(token: string) {
    try {
      return jwt.verify(token, process.env.JWT_RESET_SECRET!) as TJwtPayload;
    } catch {
      return null;
    }
  },
};
