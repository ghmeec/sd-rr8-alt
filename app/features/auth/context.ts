import { createContext, type RouterContextProvider } from "react-router";
import type { User } from "./model";

export const userContext = createContext<User | null>(null);

/** For loaders/actions under the protected layout: middleware guarantees a user. */
export function requireUser(context: Readonly<RouterContextProvider>): User {
  const user = context.get(userContext);
  if (!user) throw new Error("requireUser() called outside the protected layout");
  return user;
}
