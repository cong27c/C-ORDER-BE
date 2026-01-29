import { z } from "zod";

export const ForgotPasswordDTO = z.object({
  email: z.string().email(),
});

export const ForgotPasswordResponseDTO = z.object({
  resetToken: z.string(),
});
