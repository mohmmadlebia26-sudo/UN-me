window.createPaddleOCR = async function() {
  if (window.paddleOCRInstance) {
    return window.paddleOCRInstance;
  }

  if (window.paddleOCRPromise) {
    return window.paddleOCRPromise;
  }

  window.paddleOCRPromise = (async () => {
    const { PaddleOCR } = await import("@paddleocr/paddleocr-js");

    return await PaddleOCR.create({
      lang: "en",
      ocrVersion: "PP-OCRv5",
      worker: true,
      ortOptions: {
        backend: "wasm",
        wasmPaths: "https://cdn.jsdelivr.net/npm/onnxruntime-web/dist/",
        numThreads: 2,
        simd: true
      }
    });
  })();

  try {
    window.paddleOCRInstance = await window.paddleOCRPromise;
    return window.paddleOCRInstance;
  } catch (error) {
    window.paddleOCRPromise = null;
    throw error;
  }
};