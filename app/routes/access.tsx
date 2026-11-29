import {
  getPermissionsForRole,
  PERMISSION_META,
  PERMISSIONS,
  ROLE_META,
  ROLES,
  requirePermission,
  requirePermissionMiddleware,
} from "~/features/auth";
import { RouteErrorView } from "~/shared/ui/route-error-view";
import type { Route } from "./+types/access";

export const clientMiddleware: Route.ClientMiddlewareFunction[] = [
  requirePermissionMiddleware("access:read", { message: "Only administrators can view access control." }),
];

export const meta: Route.MetaFunction = () => [{ title: "Access control · ShopDash" }];

export function clientLoader({ context }: Route.ClientLoaderArgs) {
  const user = requirePermission(context, "access:read", {
    message: "Only administrators can view access control.",
  });
  return { user };
}

export default function AccessControlPage({ loaderData }: Route.ComponentProps) {
  const { user } = loaderData;

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <header>
        <h1 className="text-2xl font-semibold">Access control</h1>
        <p className="mt-1 text-sm text-zinc-500">
          Signed in as <span className="font-medium text-zinc-900 dark:text-zinc-100">{user.name}</span> (
          {ROLE_META[user.role].label}) with {user.permissions.length} granted permissions.
        </p>
      </header>

      <section aria-labelledby="roles-heading" className="grid gap-4 md:grid-cols-3">
        <h2 id="roles-heading" className="sr-only">
          Roles
        </h2>
        {ROLES.map((role) => {
          const metaInfo = ROLE_META[role];
          const count = getPermissionsForRole(role).length;
          const isCurrent = user.role === role;
          return (
            <div key={role} className="rounded-lg border p-4 dark:border-zinc-800">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-semibold">{metaInfo.label}</h3>
                {isCurrent && (
                  <span className="rounded-full bg-zinc-900 px-2 py-0.5 text-xs text-white dark:bg-white dark:text-zinc-900">
                    Your role
                  </span>
                )}
              </div>
              <p className="mt-1 text-sm text-zinc-500">{metaInfo.description}</p>
              <p className="mt-3 text-xs font-medium text-zinc-600 dark:text-zinc-400">
                {count} permission{count === 1 ? "" : "s"}
              </p>
            </div>
          );
        })}
      </section>

      <section aria-labelledby="matrix-heading" className="overflow-x-auto rounded-lg border dark:border-zinc-800">
        <h2 id="matrix-heading" className="border-b px-4 py-3 text-sm font-semibold dark:border-zinc-800">
          Role permissions matrix
        </h2>
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-zinc-50 text-xs uppercase text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900">
            <tr>
              <th className="px-4 py-3 font-medium">Permission</th>
              {ROLES.map((role) => (
                <th key={role} className="px-4 py-3 text-center font-medium">
                  {ROLE_META[role].label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y dark:divide-zinc-800">
            {PERMISSIONS.map((permission) => {
              const info = PERMISSION_META[permission];
              return (
                <tr key={permission}>
                  <td className="px-4 py-3">
                    <div className="font-medium">{info.label}</div>
                    <div className="text-xs text-zinc-500">
                      <code>{permission}</code> · {info.description}
                    </div>
                  </td>
                  {ROLES.map((role) => {
                    const allowed = getPermissionsForRole(role).includes(permission);
                    return (
                      <td key={role} className="px-4 py-3 text-center">
                        <span
                          aria-hidden="true"
                          className={allowed ? "font-semibold text-green-700 dark:text-green-400" : "text-zinc-400"}
                        >
                          {allowed ? "✓" : "—"}
                        </span>
                        <span className="sr-only">{allowed ? "Allowed" : "Not allowed"}</span>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>
    </div>
  );
}

export function ErrorBoundary() {
  return <RouteErrorView />;
}
