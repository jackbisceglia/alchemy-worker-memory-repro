# Alchemy dev memory with one Cloudflare Worker

[The stack](./alchemy.run.ts) uses local state and runs [one Effect Worker](./api.ts) that returns `ok`. On Linux, the Alchemy sidecar reached 1,659 MiB RSS before the first request. The question is how much memory Rolldown keeps after the build finishes.

## Run locally

Tested on WSL2 x86-64 with Node 24.18.0, pnpm 10.33.0, Alchemy 2.0.0-beta.88 and Effect 4.2.1. Use a POSIX shell with port 8080 free. No Cloudflare account or credentials are needed.

```sh
git clone https://github.com/jackbisceglia/alchemy-worker-memory-repro.git
cd alchemy-worker-memory-repro
pnpm install --frozen-lockfile --ignore-scripts
pnpm dev
```

Wait for the Worker to start. [The preload script](./memory.cjs) prints the sidecar PID, resident memory (RSS), used JavaScript heap and external memory every five seconds. In another terminal, run `curl http://localhost:8080/`. Edit the response string in `api.ts` to trigger a rebuild. Stop the server with Ctrl+C.

## Isolate the bundler

Run `pnpm measure` to call this beta's internal `WorkerBundle.watch` directly, without starting the CLI or workerd. [The probe](./measure.mjs) forces garbage collection before each sample. It measures the process before bundling, one second after the first bundle, and three seconds after the watcher closes.

To compare [Rolldown 1.3.4's idle memory reclamation](https://github.com/rolldown/rolldown/releases/tag/v1.3.4) with the pinned 1.2.16, run the following in a disposable clone. This changes the manifest and lockfile.

```sh
pnpm measure
pnpm pkg set pnpm.overrides.rolldown=1.3.4
pnpm install --ignore-scripts
pnpm measure
```

One run of the probe gave these results in MiB.

| Phase | RSS, 1.2.16 | RSS, 1.3.4 | Heap used, both |
| --- | ---: | ---: | ---: |
| Before | 204 | 205 | 35 |
| Watching | 1,264 | 860 | 80 |
| Closed | 1,254 | 671 | 69 |

The heap stayed similar while resident memory fell with 1.3.4. RSS includes pages retained by the native allocator. This short test cannot establish an unbounded leak.
