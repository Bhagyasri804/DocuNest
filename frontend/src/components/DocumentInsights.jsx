import { useMemo } from 'react';
import { documentInsights } from '../utils/documentInsights';
import { exportDocuments } from '../utils/exportDocuments';
import { DocumentMetrics } from './DocumentMetrics';
import { CategoryBreakdown } from './CategoryBreakdown';
import { ExpiryQueue } from './ExpiryQueue';
export function DocumentInsights({ documents, onOpen }) {
  const { counts, categories, upcoming } = useMemo(() => documentInsights(documents), [documents]);
  return <details className="workspace-tool">
    <summary>Current page insights</summary>
    <p>Statistics and CSV export include only the documents on this page.</p>
    <button className="btn" disabled={!documents.length} onClick={() => exportDocuments(documents)}>Export page as CSV</button>
    <DocumentMetrics counts={counts}/>
    <CategoryBreakdown categories={categories} total={counts.total}/>
    <ExpiryQueue upcoming={upcoming} onOpen={onOpen}/>
  </details>;
}
