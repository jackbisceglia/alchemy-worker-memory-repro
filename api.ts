import * as Cloudflare from "@alchemy.run/cloudflare";
import { Effect } from "effect";
import { HttpServerResponse } from "effect/http";

export default Cloudflare.Worker(
  "Api",
  {
    main: import.meta.url,
    dev: { port: 8080, strictPort: true },
    compatibility: { date: "2026-06-02", flags: ["nodejs_compat"] },
  },
  Effect.succeed({ fetch: Effect.succeed(HttpServerResponse.text("ok")) }),
);
