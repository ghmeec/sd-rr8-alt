import { redirect } from "react-router";
import { logout } from "~/features/auth";

export async function clientAction() {
  await logout();
  throw redirect("/login");
}

// GET /logout (typed URL, prefetch, crawler) does nothing harmful
export function clientLoader() {
  throw redirect("/");
}
