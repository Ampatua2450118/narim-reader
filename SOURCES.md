# Sources

Each provider implements `MangaSource` (src/services/sources/types.ts) and is listed in
`registry.ts`. Sync (`sync.ts`) is the only code that writes catalog tables, using the
service-role key, and only runs from the secret-protected cron route.

Built in:
- `mock` – fictional sample data. Works out of the box.
- `json-feed` – YOUR server. Disabled unless JSON_SOURCE_URL is set. Only point it at
  content you own or are licensed to use; respect the provider's terms and copyright law.
  Do not use it to bypass logins, paywalls, DRM, or access controls.

json-feed contract (all responses JSON, image URLs must be https):
- GET /manga?q=&page=                         -> SourceManga[]
- GET /manga/{id}                             -> SourceManga
- GET /manga/{id}/chapters                    -> SourceChapter[]
- GET /manga/{id}/chapters/{chapterId}/pages  -> SourcePage[]
- GET /latest?page=                           -> SourceManga[]
Shapes are the zod schemas in types.ts. Covers from a new host also need that host added to
`images.remotePatterns` in next.config.ts.

Status: json-feed has NOT been tested against a real server.
