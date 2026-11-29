export const ROLES = ["admin", "moderator", "user"] as const;
export type Role = (typeof ROLES)[number];

export const PERMISSIONS = [
  "products:read",
  "products:create",
  "products:update",
  "products:update-stock",
  "products:delete",
  "access:read",
] as const;
export type Permission = (typeof PERMISSIONS)[number];

export type User = {
  id: number;
  username: string;
  email: string;
  name: string;
  avatarUrl: string;
  role: Role;
  permissions: readonly Permission[];
};

export type Credentials = { username: string; password: string };
