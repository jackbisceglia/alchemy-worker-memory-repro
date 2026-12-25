// Run with node --expose-gc measure.mjs from this directory.
// Internal import specific to the tested Alchemy beta.
import * as NodeServices from "@effect/platform-node/NodeServices";
import { Effect, Stream } from "effect";
import { WorkerBundle } from "./node_modules/@alchemy.run/cloudflare/lib/Workers/Sources/Rolldown.js";

function sample(phase) {
  global.gc();
  global.gc();
  const { rss, heapUsed, external } = process.memoryUsage();
  console.log(
    phase,
    "RSS / heapUsed / external (MiB)",
    ...[rss, heapUsed, external].map((bytes) => Math.round(bytes / 1048576)),
  );
}

sample("before");
await Effect.runPromise(
  Effect.gen(function* () {
    const bundler = yield* WorkerBundle;
    const config = {
      id: "Api",
      main: "api.ts",
      compatibility: { date: "2026-06-02", flags: ["nodejs_compat"] },
      entry: { kind: "effect", exports: {} },
      stack: { name: "tiny", stage: "dev_lab" },
      extraOptions: undefined,
    };
    yield* bundler.watch(config).pipe(
      Stream.filter((event) => event._tag !== "Start"),
      Stream.take(1),
      Stream.runForEach((event) =>
        Effect.gen(function* () {
          if (event._tag === "Error") throw event.error;
          yield* Effect.sleep(1000);
          sample("watching");
        }),
      ),
    );
  }).pipe(Effect.provide(NodeServices.layer)),
);
await new Promise((resolve) => setTimeout(resolve, 3000));
sample("closed");
