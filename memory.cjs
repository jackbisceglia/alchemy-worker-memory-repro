const { basename } = require("node:path");

if (basename(process.argv[1] ?? "") === "Sidecar.js") {
  const mib = (bytes) => Math.round(bytes / 1024 / 1024);
  setInterval(() => {
    const { rss, heapUsed, external } = process.memoryUsage();
    console.error(
      `[Sidecar.js pid ${process.pid}] RSS ${mib(rss)} MiB, heap used ${mib(heapUsed)} MiB, external ${mib(external)} MiB`,
    );
  }, 5000).unref();
}
