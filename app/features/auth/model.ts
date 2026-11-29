export type Role = "admin" | "moderator" | "user";

export type User = {
  id: number;
  username: string;
  email: string;
  name: string;
  avatarUrl: string;
  role: Role;
};

export type Credentials = { username: string; password: string };
