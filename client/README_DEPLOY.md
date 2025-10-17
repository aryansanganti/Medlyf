# Client-only deploy notes

## Local build
cd client
pnpm install
pnpm build
# serve the dist folder locally:
npx serve -s dist   # or use a static server of your choice

## Docker (recommended for consistent production)
# build (from client folder)
docker build -t vibe-client:latest .

# run
docker run --rm -p 8080:80 vibe-client:latest
# visit http://localhost:8080

## Netlify
- Connect your repository to Netlify
- Set base directory to `client` (or set build command `pnpm build` and publish `client/dist`)
- Netlify will use netlify.toml -> publish `dist` and redirect SPA routes to index.html

## Vercel
- Deploy the `client` folder (set project root to client) or use vercel.json
- Vercel will run `pnpm build` and serve `dist`

## Notes
- The Dockerfile uses corepack -> pnpm. Ensure pnpm-lock.yaml exists for reproducible builds.
- If your app calls backend APIs, update the runtime host or environment variables to point to the backend (CORS and relative path handling).
