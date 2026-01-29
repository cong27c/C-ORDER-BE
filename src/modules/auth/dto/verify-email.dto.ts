import { z } from "zod";

export const VerifyEmailDTO = z.object({
  token: z.string(),
});

export const VerifyEmailResponseDTO = z.object({
  success: z.literal(true),
});
