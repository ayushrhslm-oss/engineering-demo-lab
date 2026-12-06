import { copyFile, mkdir } from "node:fs/promises";
const pkg = new URL(
  "../node_modules/@huggingface/transformers/",
  import.meta.url,
);
const output = new URL("../public/model-runtime/", import.meta.url);
await mkdir(output, { recursive: true });
for (const file of [
  "transformers.min.js",
  "ort-wasm-simd-threaded.jsep.mjs",
  "ort-wasm-simd-threaded.jsep.wasm",
])
  await copyFile(new URL("dist/" + file, pkg), new URL(file, output));
await copyFile(
  new URL("LICENSE", pkg),
  new URL("LICENSE-transformers.txt", output),
);
