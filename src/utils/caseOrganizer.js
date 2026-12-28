import { CATEGORIES, LANGUAGES } from '../data/mockCases.js';

export function getCaseTier(caseItem) {
  const score = Number(caseItem?.cuiScore);
  const priority = String(caseItem?.priority || caseItem?.urgency || '').toUpperCase();
  if (priority === 'CRITICAL') return 'CRITICAL';
  if (priority === 'HIGH') return 'HIGH';
  if (Number.isFinite(score)) {
    if (score >= 90) return 'CRITICAL';
    if (score >= 75) return 'HIGH';
  }
  return 'ROUTINE';
}

export function getCaseFolder(caseItem) {
  const category = String(caseItem?.category || '').trim();
  if (category.includes('Criminal') || category.includes('Bail')) return 'Criminal & Bail';
  if (category.includes('Family') || category.includes('Custody')) return 'Family & Welfare';
  if (category.includes('Land') || category.includes('Acquisition')) return 'Land & Compensation';
  if (category.includes('Motor') || category.includes('Accident')) return 'Motor Accident Claims';
  if (category.includes('NI Act') || category.includes('Cheque')) return 'Cheque & NI Act';
  if (category.includes('Civil') || category.includes('Property')) return 'Civil & Property';
  if (category) return category;
  return 'General Docket';
}

export function getCaseStatus(caseItem) {
  const status = String(caseItem?.status || '').toUpperCase();
  if (['APPROVED', 'PUBLISHED', 'SCHEDULED', 'HEARD'].includes(status)) return 'APPROVED';
  if (['DEFERRED', 'COMPLIANCE HOLD'].includes(status)) return 'DEFERRED';
  if (['FLAGGED', 'HIGH-RISK'].includes(status)) return 'FLAGGED';
  return 'PENDING';
}

function safeText(value) {
  return String(value ?? '').trim();
}

export function organizeCases(cases, options = {}) {
  const source = Array.isArray(cases) ? cases : [];
  const {
    folder = 'All',
    tier = 'All',
    language = 'All',
    status = 'All',
    query = '',
    sortMode = 'AI_CUI',
    batchKey = ''
  } = options;
  const normalizedQuery = safeText(query).toLowerCase();

  const filtered = source.filter((caseItem) => {
    if (folder !== 'All' && getCaseFolder(caseItem) !== folder) return false;
    if (tier !== 'All') {
      const matchTier = tier === 'HIGH' ? ['HIGH', 'CRITICAL'].includes(getCaseTier(caseItem)) : getCaseTier(caseItem) === tier;
      if (!matchTier) return false;
    }
    if (language !== 'All' && caseItem.originalLanguage !== language) return false;
    if (status !== 'All') {
      if (status === 'BATCHABLE') {
        if (!caseItem.clusterTag) return false;
      } else if (getCaseStatus(caseItem) !== status) return false;
    }
    if (batchKey && caseItem.clusterTag !== batchKey) return false;
    if (normalizedQuery) {
      const briefText = Array.isArray(caseItem.brief?.statutes)
        ? caseItem.brief.statutes.map((item) => item.text).join(' ')
        : '';
      const haystack = [
        caseItem.title,
        caseItem.cnrNumber,
        caseItem.category,
        getCaseFolder(caseItem),
        caseItem.originalLanguage,
        caseItem.petitioner,
        caseItem.respondent,
        briefText
      ].map(safeText).join(' ').toLowerCase();
      if (!haystack.includes(normalizedQuery)) return false;
    }
    return true;
  });

  return filtered.slice().sort((a, b) => {
    if (sortMode === 'FIFO_OLDEST') return (Number(b.pendencyDays) || 0) - (Number(a.pendencyDays) || 0);
    if (sortMode === 'DEADLINE_SOONEST') {
      return String(a.filingDate || '').localeCompare(String(b.filingDate || ''));
    }
    if (sortMode === 'CATEGORY_AZ') {
      return String(a.category || '').localeCompare(String(b.category || ''));
    }
    return (Number(b.cuiScore) || 0) - (Number(a.cuiScore) || 0)
      || String(a.cnrNumber || '').localeCompare(String(b.cnrNumber || ''));
  });
}

export function groupCasesByFolder(cases) {
  const groups = new Map();
  (Array.isArray(cases) ? cases : []).forEach((caseItem) => {
    const label = getCaseFolder(caseItem);
    if (!groups.has(label)) groups.set(label, { items: [], criticalCount: 0, scoreTotal: 0 });
    const bucket = groups.get(label);
    bucket.items.push(caseItem);
    if (getCaseTier(caseItem) === 'CRITICAL') bucket.criticalCount += 1;
    bucket.scoreTotal += Number(caseItem?.cuiScore) || 0;
  });

  return Array.from(groups.entries()).map(([label, value]) => ({
    id: label,
    label,
    count: value.items.length,
    criticalCount: value.criticalCount,
    avgCui: value.items.length ? value.scoreTotal / value.items.length : 0,
    items: value.items
  })).sort((a, b) =>
    b.criticalCount - a.criticalCount
    || b.avgCui - a.avgCui
    || b.count - a.count
    || a.label.localeCompare(b.label)
  );
}

export function paginateCases(items, page = 1, pageSize = 10) {
  const safeItems = Array.isArray(items) ? items : [];
  const safeSize = [10, 20, 50].includes(Number(pageSize)) ? Number(pageSize) : 10;
  const totalPages = Math.max(1, Math.ceil(safeItems.length / safeSize));
  const currentPage = Math.min(Math.max(1, Number(page) || 1), totalPages);
  const start = (currentPage - 1) * safeSize;
  return {
    currentPage,
    pageSize: safeSize,
    totalPages,
    totalItems: safeItems.length,
    start,
    end: Math.min(start + safeSize, safeItems.length),
    items: safeItems.slice(start, start + safeSize)
  };
}

export function getFolderSummaryCounts(cases) {
  const counts = {
    All: 0, Critical: 0, High: 0, Routine: 0,
    Batchable: 0, Approved: 0, Deferred: 0, Flagged: 0,
    categories: {}, languages: {}, folders: {}
  };
  (Array.isArray(cases) ? cases : []).forEach((caseItem) => {
    counts.All += 1;
    const tier = getCaseTier(caseItem);
    if (tier === 'CRITICAL') counts.Critical += 1;
    else if (tier === 'HIGH') counts.High += 1;
    else counts.Routine += 1;
    if (caseItem.clusterTag) counts.Batchable += 1;
    const status = getCaseStatus(caseItem);
    if (status === 'APPROVED') counts.Approved += 1;
    if (status === 'DEFERRED') counts.Deferred += 1;
    if (status === 'FLAGGED') counts.Flagged += 1;
    const category = String(caseItem.category || 'General');
    const language = String(caseItem.originalLanguage || 'Unknown');
    const folder = getCaseFolder(caseItem);
    counts.categories[category] = (counts.categories[category] || 0) + 1;
    counts.languages[language] = (counts.languages[language] || 0) + 1;
    counts.folders[folder] = (counts.folders[folder] || 0) + 1;
  });
  return counts;
}

export { CATEGORIES, LANGUAGES };
