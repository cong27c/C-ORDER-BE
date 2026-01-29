import { z } from "zod";

export const ResetPasswordDTO = z.object({
  token: z.string(),
  newPassword: z.string().min(8),
});

export const ResetPasswordResponseDTO = z.object({
  success: z.literal(true),
});
