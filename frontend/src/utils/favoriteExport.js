import { downloadReport } from './reportDownload';
export function exportFavorites(rows) {
  downloadReport('docunest-favorites', ['Document ID', 'Title', 'Category', 'Added'], rows.map(row => [row.id, row.doc?.title, row.doc?.category, row.added]));
}
