import { useState } from 'react';
import { storageKey } from '../../utils/reviewStorage';
import { useReviewStorage } from '../../hooks/useReviewStorage';
import { validFavorite, addFavorites, favoriteRows } from '../../utils/favorites';
import { FavoriteControls } from './FavoriteControls';
import { FavoriteExport } from './FavoriteExport';
import { FavoriteList } from './FavoriteList';
export function FavoritesPanel({ userId, documents, selection, onOpen }) {
  const store = useReviewStorage(storageKey(userId, 'favorites'), validFavorite);
  const [query, setQuery] = useState('');
  const [order, setOrder] = useState('recent');
  const [error, setError] = useState('');
  const rows = favoriteRows(store.entries, documents, query, order);
  function add() {
    try { store.update(items => addFavorites(items, selection.selected.map(doc => doc.id))); setError(''); }
    catch (err) { setError(err.message); }
  }
  return <section className="review-section extra-review"><h3>Favorites</h3>
    <p>Pin references using the Selection tool. Favorites stay in this browser.</p>
    <FavoriteControls query={query} onQuery={setQuery} order={order} onOrder={setOrder} onAdd={add} count={selection.selected.length}/>
    {(error || store.error) && <p role="alert">{error || store.error}</p>}
    <p role="status">{rows.length} matching favorites · {store.entries.length} total</p>
    <FavoriteExport rows={rows}/>
    <FavoriteList rows={rows} onOpen={onOpen} onRemove={id => store.update(items => items.filter(item => item.id !== id))}/>
  </section>;
}
