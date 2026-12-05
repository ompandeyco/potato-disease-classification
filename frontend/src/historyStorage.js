const HISTORY_STORAGE_KEY = "potato_analysis_history";
const MAX_HISTORY_ITEMS = 25;
const VALID_CLASSES = new Set(["Early Blight", "Late Blight", "Healthy"]);

function isValidRecord(item) {
  if (!item || typeof item !== "object") return false;
  if (typeof item.id !== "string" || !item.id.trim()) return false;
  if (typeof item.timestamp !== "string" || Number.isNaN(Date.parse(item.timestamp))) return false;
  if (!VALID_CLASSES.has(item.predictedClass)) return false;
  if (typeof item.confidence !== "number" || Number.isNaN(item.confidence)) return false;
  if (item.thumbnail !== null && item.thumbnail !== undefined && typeof item.thumbnail !== "string") {
    return false;
  }
  return true;
}

export function loadAnalysisHistory() {
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(isValidRecord)
      .sort((a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp));
  } catch {
    return [];
  }
}

function persistHistoryList(items) {
  let candidates = items.slice(0, MAX_HISTORY_ITEMS);
  while (candidates.length > 0) {
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(candidates));
      return { ok: true, items: candidates };
    } catch (err) {
      if (candidates.length > 1) {
        candidates = candidates.slice(0, candidates.length - 1);
      } else {
        // Last resort: drop thumbnail on the single item if quota is tight
        try {
          const compact = [{ ...candidates[0], thumbnail: null }];
          localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(compact));
          return { ok: true, items: compact };
        } catch {
          return { ok: false, items: loadAnalysisHistory() };
        }
      }
    }
  }
  return { ok: true, items: [] };
}

export function saveAnalysisRecord({ predictedClass, confidence, thumbnail, guidance }) {
  if (!VALID_CLASSES.has(predictedClass)) {
    return { ok: false, items: loadAnalysisHistory() };
  }
  const newRecord = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    timestamp: new Date().toISOString(),
    predictedClass,
    confidence: Number(confidence),
    thumbnail: thumbnail || null,
    guidance: guidance || null,
  };
  const existing = loadAnalysisHistory();
  return persistHistoryList([newRecord, ...existing]);
}

export function deleteAnalysisRecord(id) {
  const updated = loadAnalysisHistory().filter((item) => item.id !== id);
  try {
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage write errors during delete
  }
  return updated;
}

export function clearAnalysisHistory() {
  try {
    localStorage.removeItem(HISTORY_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
  return [];
}

export function createThumbnailDataUrl(file, maxSize = 128, quality = 0.6) {
  return new Promise((resolve) => {
    if (!file) {
      resolve(null);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new window.Image();
      img.onload = () => {
        try {
          const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
          const width = Math.max(1, Math.round(img.width * scale));
          const height = Math.max(1, Math.round(img.height * scale));
          const canvas = document.createElement("canvas");
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext("2d");
          if (!ctx) {
            resolve(null);
            return;
          }
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL("image/jpeg", quality));
        } catch {
          resolve(null);
        }
      };
      img.onerror = () => resolve(null);
      img.src = reader.result;
    };
    reader.onerror = () => resolve(null);
    reader.readAsDataURL(file);
  });
}
