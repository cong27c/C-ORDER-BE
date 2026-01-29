import { z } from "zod";

export const RegisterDTO = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  fullName: z.string().min(1),
});

export type RegisterInput = z.infer<typeof RegisterDTO>;

export const RegisterResponseDTO = z.object({
  id: z.string(),
  email: z.string().email(),
  fullName: z.string(),
  verifyToken: z.string(),
});
