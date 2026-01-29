import { z } from "zod";

export const LogoutDTO = z.object({
  refreshToken: z.string(),
});

export const LogoutResponseDTO = z.object({
  success: z.literal(true),
});
