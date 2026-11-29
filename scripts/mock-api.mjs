// Offline stand-in for the DummyJSON endpoints ShopDash uses (run: pnpm mock:api, then pnpm dev:mock).
// Logins: emilys/emilyspass (admin), sophiab/sophiabpass (moderator), liamg/liamgpass (user).
import http from "node:http";

const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
const jwt = (id, mins) => `${b64({ alg: "HS256" })}.${b64({ id, exp: Math.floor(Date.now() / 1000) + mins * 60 })}.sig`;
const parseJwtId = (authHeader) => {
  try {
    const token = authHeader?.replace(/^Bearer\s+/i, "");
    const payload = JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString("utf8"));
    return payload.id;
  } catch {
    return null;
  }
};

const users = [
  {
    id: 1,
    username: "emilys",
    password: "emilyspass",
    email: "e@x.com",
    firstName: "Emily",
    lastName: "Johnson",
    image: "",
    role: "admin",
  },
  {
    id: 2,
    username: "sophiab",
    password: "sophiabpass",
    email: "s@x.com",
    firstName: "Sophia",
    lastName: "Brown",
    image: "",
    role: "moderator",
  },
  {
    id: 3,
    username: "liamg",
    password: "liamgpass",
    email: "l@x.com",
    firstName: "Liam",
    lastName: "Garcia",
    image: "",
    role: "user",
  },
];

const cats = [
  { slug: "smartphones", name: "Smartphones" },
  { slug: "laptops", name: "Laptops" },
];
const products = Array.from({ length: 30 }, (_, i) => ({
  id: i + 1,
  title: `Product ${i + 1}`,
  description: "A very fine product indeed.",
  category: i % 2 ? "laptops" : "smartphones",
  brand: i % 3 ? "Acme" : undefined,
  price: 10 + i,
  discountPercentage: 5,
  rating: 4.2,
  stock: 10 + i,
  thumbnail: "",
  images: [],
}));
const log = [];
const send = (res, code, body) => {
  res.writeHead(code, {
    "content-type": "application/json",
    "access-control-allow-origin": "*",
    "access-control-allow-headers": "*",
    "access-control-allow-methods": "*",
  });
  res.end(JSON.stringify(body));
};
http
  .createServer(async (req, res) => {
    if (req.method === "OPTIONS") return send(res, 204, {});
    const url = new URL(req.url, "http://x");
    const p = url.pathname;
    let body = "";
    for await (const c of req) body += c;
    const json = body ? JSON.parse(body) : {};
    log.push(`${req.method} ${p}${url.search} auth=${req.headers.authorization ? "yes" : "no"}`);
    if (p === "/__log") return send(res, 200, log);
    if (p === "/auth/login") {
      const user = users.find((u) => u.username === json.username && u.password === json.password);
      return user
        ? send(res, 200, { id: user.id, accessToken: jwt(user.id, 30), refreshToken: `rt-${user.id}-${Date.now()}` })
        : send(res, 400, { message: "Invalid credentials" });
    }
    if (p === "/auth/refresh") {
      const id = Number(String(json.refreshToken ?? "").split("-")[1]) || 1;
      return send(res, 200, { accessToken: jwt(id, 30), refreshToken: `rt-${id}-${Date.now()}` });
    }
    if (p === "/auth/me") {
      const id = parseJwtId(req.headers.authorization);
      const user = users.find((u) => u.id === id);
      if (!user) return send(res, 401, { message: "Invalid/expired Token!" });
      const { password: _, ...safeUser } = user;
      return send(res, 200, safeUser);
    }
    if (p === "/products/categories") return send(res, 200, cats);
    const page = (list) => {
      const limit = +url.searchParams.get("limit") || 30,
        skip = +url.searchParams.get("skip") || 0;
      return { products: list.slice(skip, skip + limit), total: list.length, skip, limit };
    };
    if (p === "/products") return send(res, 200, page(products));
    if (p === "/products/search") {
      const q = (url.searchParams.get("q") || "").toLowerCase();
      return send(res, 200, page(products.filter((x) => x.title.toLowerCase().includes(q))));
    }
    if (p.startsWith("/products/category/"))
      return send(res, 200, page(products.filter((x) => x.category === p.split("/")[3])));
    if (p === "/products/add") return send(res, 201, { id: 999, ...json });
    const m = p.match(/^\/products\/(\d+)$/);
    if (m) {
      const item = products.find((x) => x.id === +m[1]);
      if (!item) return send(res, 404, { message: `Product with id '${m[1]}' not found` });
      if (req.method === "DELETE") return send(res, 200, { ...item, isDeleted: true });
      if (req.method === "PATCH") return send(res, 200, { ...item, ...json });
      return send(res, 200, item);
    }
    send(res, 404, { message: "not found" });
  })
  .listen(4010, () => console.log("mock api on 4010"));
