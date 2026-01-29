import bcrypt from "bcrypt";
import { jwtUtil } from "@/core/utils/jwt.util";
import { authRepository } from "./auth.repository";
import { AUTH_ERROR } from "./auth.constant";
import { AuthProviderType } from "@prisma/client";
import { firebaseAdmin } from "@/core/config/firebase-admin";

export const authService = {
  async loginWithFirebase(idToken: string) {
    const decoded = await firebaseAdmin.auth().verifyIdToken(idToken);

    const phone = decoded.phone_number;
    if (!phone) {
      throw new Error(AUTH_ERROR.PHONE_NOT_FOUND);
    }

    let user = await authRepository.findUserByPhone(phone);

    if (!user) {
      user = await authRepository.createUser({ phone });
    }

    const accessToken = jwtUtil.signAccessToken({ userId: user.id });
    const refreshToken = jwtUtil.signRefreshToken({ userId: user.id });

    await authRepository.saveRefreshToken(user.id, refreshToken);

    return { accessToken, refreshToken };
  },

  async loginWithProvider(
    provider: AuthProviderType,
    providerId: string,
    profile: { email?: string; fullName?: string }
  ) {
    // 1. Tìm user đã liên kết với provider
    let authProvider = await authRepository.findAuthProvider(
      provider,
      providerId
    );

    let user;
    if (!authProvider) {
      // 2. Nếu chưa có, tạo user mới
      if (!profile.email) {
        throw new Error("Email is required from provider");
      }

      user = await authRepository.createUser({
        email: profile.email,
        fullName: profile.fullName || "Unknown",
        password: null, // mật khẩu null vì login bằng OAuth
        isVerified: true, // OAuth provider đã verify email
      });

      // 3. Tạo AuthProvider liên kết
      await authRepository.createAuthProvider({
        provider,
        providerId,
        userId: user.id,
      });
    } else {
      user = await authRepository.findUserById(authProvider.userId);
    }

    // 4. Tạo token
    const accessToken = jwtUtil.signAccessToken({ userId: user.id });
    const refreshToken = jwtUtil.signRefreshToken({ userId: user.id });

    await authRepository.saveRefreshToken(user.id, refreshToken);

    return { accessToken, refreshToken };
  },

  async logout(refreshToken: string) {
    await authRepository.deleteRefreshToken(refreshToken);
    return { success: true };
  },

  async refreshToken(oldRefreshToken: string) {
    const payload = jwtUtil.verifyRefreshToken(oldRefreshToken);
    if (!payload) throw new Error(AUTH_ERROR.INVALID_REFRESH_TOKEN);

    const exists = await authRepository.findRefreshToken(oldRefreshToken);
    if (!exists) throw new Error(AUTH_ERROR.INVALID_REFRESH_TOKEN);

    const newAccessToken = jwtUtil.signAccessToken({ userId: payload.userId });
    const newRefreshToken = jwtUtil.signRefreshToken({
      userId: payload.userId,
    });

    await authRepository.replaceRefreshToken(oldRefreshToken, newRefreshToken);

    return { accessToken: newAccessToken, refreshToken: newRefreshToken };
  },
};
