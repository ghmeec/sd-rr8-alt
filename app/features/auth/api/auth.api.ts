import { apiGet, publicHttp } from "~/shared/lib/http/client";
import { normalizeError } from "~/shared/lib/http/normalize-error";
import type { Credentials, User } from "../model";
import { resolvePermissions } from "../permissions";
import { MeDto, SessionDto } from "./dto";

const TOKEN_MINUTES = 30;

export async function loginRequest(c: Credentials) {
  try {
    return await publicHttp.post("auth/login", { json: { ...c, expiresInMins: TOKEN_MINUTES } }).json(SessionDto);
  } catch (e) {
    throw normalizeError(e);
  }
}

export async function refreshRequest(refreshToken: string) {
  try {
    return await publicHttp
      .post("auth/refresh", { json: { refreshToken, expiresInMins: TOKEN_MINUTES } })
      .json(SessionDto);
  } catch (e) {
    throw normalizeError(e);
  }
}

export async function fetchMe(signal: AbortSignal): Promise<User> {
  const d = await apiGet("auth/me", MeDto, { signal });
  return {
    id: d.id,
    username: d.username,
    email: d.email,
    name: `${d.firstName} ${d.lastName}`.trim(),
    avatarUrl: d.image,
    role: d.role,
    permissions: resolvePermissions(d.role, d.permissions),
  };
}
