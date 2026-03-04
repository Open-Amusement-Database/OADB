# OAuth integration notes

For production static hosting, the CMS expects a GitHub OAuth endpoint pair:

- `GET /oauth/start`
- `GET /oauth/callback`

`public/admin/config.yml` points to:

- `base_url: /oauth`
- `auth_endpoint: /start`

Use these endpoints to perform OAuth code exchange, then return a token response compatible with Decap/Sveltia login flow.

## Local development

Local development does not require OAuth:

1. Run `pnpm cms:proxy`.
2. Run `pnpm dev`.
3. Open `http://localhost:4321/admin`.

`local_backend: true` enables direct local file writes through the proxy server.
