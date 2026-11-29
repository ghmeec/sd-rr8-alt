# 0001: React Router 8 Framework Mode with ssr:false (SPA mode)

Status: Accepted
Context: Admin app behind login, external API (DummyJSON), static CDN hosting.
Decision: SPA mode; clientLoader/clientAction only; root pre-rendered at build time.
Consequences: + cheap static hosting, typed routes, automatic code splitting
− no SEO for app pages, first paint waits on JS, no server-side secrets
Revisit if: public SEO pages grow, or we need a backend-for-frontend for tokens.
