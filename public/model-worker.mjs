import { env, pipeline } from "./model-runtime/transformers.min.js";
env.allowLocalModels = false;
env.backends.onnx.wasm.numThreads = 1;
env.backends.onnx.wasm.proxy = false;
env.backends.onnx.wasm.wasmPaths = new URL(
  "./model-runtime/",
  self.location.href,
).href;
let loaded;
self.onmessage = async ({ data }) => {
  const { id, question, source } = data;
  try {
    const start = performance.now();
    if (!loaded)
      loaded = pipeline("text2text-generation", "Xenova/flan-t5-small", {
        revision: "311454e83bc784267fd7eef5940ee854144abbec",
        device: "wasm",
        dtype: "q8",
        progress_callback: (p) =>
          self.postMessage({
            id,
            type: "progress",
            status: p.status,
            progress: p.progress,
            file: p.file,
          }),
      });
    let model;
    try {
      model = await loaded;
    } catch (e) {
      loaded = undefined;
      throw e;
    }
    const loadedAt = performance.now();
    const prompt = `Answer the question by copying an exact phrase from the reference. Do not add words.\nReference: ${source}\nQuestion: ${question}\nAnswer:`;
    const result = await model(prompt, {
      max_new_tokens: 48,
      do_sample: false,
    });
    self.postMessage({
      id,
      type: "result",
      text: result[0]?.generated_text ?? "",
      loadMs: Math.round(loadedAt - start),
      inferenceMs: Math.round(performance.now() - loadedAt),
    });
  } catch (e) {
    self.postMessage({
      id,
      type: "error",
      message: e instanceof Error ? e.message : "Model unavailable",
    });
  }
};
