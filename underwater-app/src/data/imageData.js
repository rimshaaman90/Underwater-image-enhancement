// Describes the three datasets, their images and the techniques applied.
// Image files live in public/images/<dataset>/<technique>/<file>.jpg
// (written by processing/run_all.py). Metrics come from processing/metrics.json.
import metrics from "./metrics.json";

const files = Array.from({ length: 10 }, (_, i) => `img${String(i + 1).padStart(2, "0")}.jpg`);

// Techniques that exist for every dataset (generic descriptions)
const common = {
  white_balance: {
    name: "Red compensation + Gray-World white balance",
    description:
      "Red is absorbed first under water, so the red channel is boosted using information from the green channel, then each channel is scaled so the scene average becomes neutral gray.",
    why: "Directly attacks the colour cast, the most visible degradation in these images.",
  },
  clahe: {
    name: "CLAHE (Contrast Limited Adaptive Histogram Equalization)",
    description:
      "Histogram equalization on the lightness channel of LAB in 8x8 tiles, with a clip limit so noise is not over-amplified.",
    why: "Raises local contrast and detail without touching colour channels.",
  },
  dehaze: {
    name: "Underwater Dark Channel Prior dehazing (UDCP)",
    description:
      "Estimates the veiling light and a transmission map from the blue and green channels only, then inverts the haze model I = J·t + A·(1 − t).",
    why: "Removes the milky veil caused by scattering; red is ignored because it is almost absent.",
  },
  fusion: {
    name: "Multi-scale image fusion",
    description:
      "Fuses a CLAHE version and a gamma-corrected version of the white-balanced image with Laplacian-pyramid blending, weighted by edge, saturation and exposure maps.",
    why: "Combines the strengths of several corrected versions and avoids halos.",
  },
};

export const datasets = {
  uodd_a: {
    name: "Dataset 1 – UODD (heavy green cast)",
    source: "UODD, cluster A (1,421 images)",
    problems: ["Strong green-blue colour cast (red ≈ 34% of green)", "Low contrast", "Dark scenes"],
    images: files,
    best: {
      name: "White balance → CLAHE → gamma",
      description:
        "Red compensation and gray-world remove the cast, CLAHE on the L channel restores local contrast, and a mild gamma (1.15) lifts the shadows.",
      why: "The dominant problem is colour cast plus low contrast. Colour must be fixed first, otherwise CLAHE only amplifies the green.",
      result:
        "Red/green ratio moved from 0.34 to 1.00, contrast rose from 19.3 to 30.3 and sharpness (Laplacian variance) rose about 7×. Rocks, sand and urchins look natural.",
    },
    observations: {
      white_balance: "Perfect colour balance (R/G = B/G = 1.0) but contrast is unchanged and the image is slightly darker.",
      clahe: "Best contrast and detail, but the green cast is still there.",
      dehaze: "Little visible gain here: these images have a colour problem, not much haze. The result is darker and the cast gets worse.",
      fusion: "Good colour and moderate contrast, less crisp than the chosen pipeline.",
    },
  },
  uodd_b: {
    name: "Dataset 2 – UODD (hazy blue-green water)",
    source: "UODD, cluster B (1,292 images)",
    problems: ["Moderate cast, blue-green", "Hazy, low visibility at distance", "Loss of fine detail"],
    images: files,
    best: {
      name: "UDCP dehazing → white balance → sharpening",
      description:
        "Dark-channel dehazing (ω = 0.7) removes the veiling light, a partial white balance fixes the remaining tint, and unsharp masking restores edges.",
      why: "Haze is the main loss of visibility here. Dehazing is a restoration step based on the imaging model, so it is run first and colour is corrected on the clean signal.",
      result:
        "Distant rocks become clearly visible, sharpness rose about 5× (62 → 300) and the colour cast was reduced (R/G 0.45 → 0.79). Images become darker (brightness 51 → 35).",
    },
    observations: {
      white_balance: "Cast removed but the milky haze remains, so visibility is only slightly better.",
      clahe: "Strongest contrast and sharpness, but also amplifies noise and keeps the green tint.",
      dehaze: "Removes haze but darkens the image and leaves the cast.",
      fusion: "Balanced, natural look; haze is only partly removed.",
    },
  },
  uodd_c: {
    name: "Dataset 3 – UODD (bright, turbid water)",
    source: "UODD, cluster C (481 images)",
    problems: ["Washed-out, turbid look", "Uneven illumination (bright top, dark patches)", "Noise and green vegetation that fools white balance"],
    images: files,
    best: {
      name: "Partial white balance → multi-scale fusion → denoising",
      description:
        "A reduced-strength white balance (55%) is fused with CLAHE and gamma versions through Laplacian pyramids, and non-local-means denoising cleans the result.",
      why: "These scenes are already bright and contain real green algae, so full gray-world turns them purple. Fusion balances over- and under-exposed areas without halos.",
      result:
        "Colour cast reduced (R/G 0.62 → 0.89), sharpness up about 60% (1503 → 2423), highlights and shadows are better balanced and the result looks natural.",
    },
    observations: {
      white_balance: "Over-corrects scenes with plants: pinkish or purple tint appears.",
      clahe: "Highest contrast and sharpness but harsh, with the cast untouched.",
      dehaze: "Moderate contrast gain, colours stay green-blue.",
      fusion: "Closest to the chosen pipeline; the denoising step makes it smoother.",
    },
  },
};

// Technique list for one dataset: the chosen pipeline first, then the four single techniques.
export function techniquesFor(key) {
  const ds = datasets[key];
  const list = [{ id: "enhanced", ...ds.best }];
  Object.entries(common).forEach(([id, t]) =>
    list.push({ id, ...t, result: ds.observations[id] })
  );
  return list;
}

export function metricsFor(key, image, technique) {
  return metrics[key][image][technique];
}
export function originalMetrics(key, image) {
  return metrics[key][image].original;
}
