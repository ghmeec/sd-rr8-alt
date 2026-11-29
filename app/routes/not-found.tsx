import { Link } from "react-router";

export const meta = () => [{ title: "Not found · ShopDash" }];

export default function NotFound() {
  return (
    <main className="mx-auto max-w-xl p-8">
      <h1 className="text-2xl font-semibold">404</h1>
      <p className="mt-2 text-zinc-600">This page doesn't exist.</p>
      <Link to="/" className="mt-4 inline-block underline">
        Back to dashboard
      </Link>
    </main>
  );
}
