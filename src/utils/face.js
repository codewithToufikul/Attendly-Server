// Mock face embedding utilities for demo
// In production, replace with face-api.js or MediaPipe to generate consistent embeddings.

export const imageToEmbedding = async (dataUrl) => {
  // Deterministic pseudo-embedding from image data URL for demo
  // Hash the dataUrl string into a fixed-length vector
  const vecLen = 128;
  const vec = new Array(vecLen).fill(0);
  let h1 = 2166136261;
  for (let i = 0; i < dataUrl.length; i++) {
    h1 ^= dataUrl.charCodeAt(i);
    h1 += (h1 << 1) + (h1 << 4) + (h1 << 7) + (h1 << 8) + (h1 << 24);
    // distribute across vector
    vec[i % vecLen] = (vec[i % vecLen] + (h1 >>> 0)) % 100000;
  }
  // Normalize to [0,1]
  const max = Math.max(1, ...vec);
  return vec.map(v => v / max);
};
