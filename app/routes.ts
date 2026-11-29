import { index, layout, prefix, type RouteConfig, route } from "@react-router/dev/routes";

export default [
  route("login", "routes/login.tsx"), // public
  route("logout", "routes/logout.tsx"), // POST only
  layout("routes/_app-layout.tsx", [
    // everything in here is protected by clientMiddleware
    index("routes/home.tsx"),
    route("access", "routes/access.tsx"),
    ...prefix("products", [
      index("routes/products._index.tsx"),
      route("new", "routes/products.new.tsx"), // static "new" ranks above :productId
      route(":productId", "routes/products.$productId.tsx"),
      route(":productId/edit", "routes/products.$productId.edit.tsx"),
      route(":productId/destroy", "routes/products.$productId.destroy.tsx"), // action-only
    ]),
  ]),
  route("*", "routes/not-found.tsx"),
] satisfies RouteConfig;
