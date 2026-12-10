const levels = {
  1: "low",
  2: "medium",
  3: "high"
};

const names = {
  "low-low": "Low Performance – Low Potential",
  "low-medium": "Low Performance – Medium Potential",
  "low-high": "Low Performance – High Potential",
  "medium-low": "Medium Performance – Low Potential",
  "medium-medium": "Medium Performance – Medium Potential",
  "medium-high": "Medium Performance – High Potential",
  "high-low": "High Performance – Low Potential",
  "high-medium": "High Performance – Medium Potential",
  "high-high": "High Performance – High Potential"
};

export function classify(performanceScore, potentialScore) {
  if (!Number.isInteger(performanceScore) || !levels[performanceScore]) {
    throw new RangeError("Performance score must be an integer from 1 to 3.");
  }
  if (!Number.isInteger(potentialScore) || !levels[potentialScore]) {
    throw new RangeError("Potential score must be an integer from 1 to 3.");
  }

  const performance = levels[performanceScore];
  const potential = levels[potentialScore];
  const key = `${performance}-${potential}`;

  return {
    key,
    name: names[key],
    performance,
    potential
  };
}

export const ratingLabels = ["Low", "Medium", "High"];
