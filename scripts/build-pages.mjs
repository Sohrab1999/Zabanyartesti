import { mkdir, writeFile } from "node:fs/promises";
await mkdir("pages-dist", { recursive: true });
await writeFile("pages-dist/index.html", "<!doctype html><html><meta charset=utf-8><title>Zabanyartesti</title><p>Configure APP_ORIGIN for the application server.</p></html>");
await writeFile("pages-dist/_routes.json", JSON.stringify({ version: 1, include: ["/*"], exclude: [] }));
