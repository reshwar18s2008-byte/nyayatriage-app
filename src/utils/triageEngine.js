export function calculateCuiScore({
  statutoryUrgency,
  pendencyWeight,
  readinessScore,
  clusterBonus,
  variance = 0,
  min = 0,
  max = 100
}) {
  return Math.min(
    max,
    Math.max(
      min,
      statutoryUrgency + pendencyWeight + readinessScore + clusterBonus + variance
    )
  );
}

export function groupCasesByCluster(cases) {
  const batches = {};
  const standalone = [];

  cases.forEach((caseItem) => {
    if (caseItem.clusterTag) {
      if (!batches[caseItem.clusterTag]) {
        batches[caseItem.clusterTag] = [];
      }
      batches[caseItem.clusterTag].push(caseItem);
    } else {
      standalone.push(caseItem);
    }
  });

  return { batches, standalone };
}
