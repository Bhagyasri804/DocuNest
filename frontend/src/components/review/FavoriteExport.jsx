import { exportFavorites } from '../../utils/favoriteExport';
export function FavoriteExport({ rows }) {
  return <button type="button" disabled={!rows.length} onClick={() => exportFavorites(rows)}>Export matching favorites</button>;
}
