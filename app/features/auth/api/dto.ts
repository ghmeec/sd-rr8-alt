import { z } from "zod";

export const SessionDto = z.object({
  accessToken: z.string().min(1),
  refreshToken: z.string().min(1),
});

export const MeDto = z.object({
  id: z.number(),
  username: z.string(),
  email: z.string(),
  firstName: z.string(),
  lastName: z.string(),
  image: z.string().catch(""),
  role: z.enum(["admin", "moderator", "user"]).catch("user"), // unknown role → least privilege
});
