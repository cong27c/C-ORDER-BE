import { prisma } from "@/core/prisma";
import { AuthProviderType } from "@prisma/client";

export const authRepository = {
  /* ================= USER ================= */

  findUserByPhone(phone: string) {
    return prisma.user.findUnique({
      where: { phone },
    });
  },

  findUserById(id: string) {
    return prisma.user.findUnique({
      where: { id },
    });
  },

  createUser(data: { phone: string; fullName?: string }) {
    return prisma.user.create({
      data,
    });
  },

  updateUser(id: string, data: Partial<{ fullName: string; email: string }>) {
    return prisma.user.update({
      where: { id },
      data,
    });
  },

  /* ================= OTP ================= */

  saveOtp(data: { phone: string; otpHash: string; expiresAt: Date }) {
    return prisma.otp.create({
      data,
    });
  },

  findLatestOtp(phone: string) {
    return prisma.otp.findFirst({
      where: { phone },
      orderBy: { createdAt: "desc" },
    });
  },

  increaseOtpAttempt(otpId: string) {
    return prisma.otp.update({
      where: { id: otpId },
      data: {
        attempts: { increment: 1 },
      },
    });
  },

  /* ================= AUTH PROVIDER (OPTIONAL) ================= */

  findAuthProvider(provider: AuthProviderType, providerId: string) {
    return prisma.authProvider.findUnique({
      where: {
        provider_providerId: { provider, providerId },
      },
    });
  },

  createAuthProvider(data: {
    provider: AuthProviderType;
    providerId: string;
    userId: string;
  }) {
    return prisma.authProvider.create({
      data,
    });
  },

  /* ================= REFRESH TOKEN ================= */

  saveRefreshToken(userId: string, refreshToken: string) {
    return prisma.refreshToken.create({
      data: {
        userId,
        token: refreshToken,
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 ngày
      },
    });
  },

  findRefreshToken(token: string) {
    return prisma.refreshToken.findUnique({
      where: { token },
    });
  },

  deleteRefreshToken(token: string) {
    return prisma.refreshToken.delete({
      where: { token },
    });
  },

  replaceRefreshToken(oldToken: string, newToken: string) {
    return prisma.refreshToken.update({
      where: { token: oldToken },
      data: {
        token: newToken,
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      },
    });
  },
};
