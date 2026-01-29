import { z } from "zod";

export const AuthTokenResponseDTO = z.object({
  accessToken: z.string(),
  refreshToken: z.string(),
});
