import { useState } from 'react';
export function CollectionForm({ onCreate, disabled }) {
  const [name, setName] = useState('');
  function submit(event) {
    event.preventDefault();
    if (onCreate(name)) setName('');
  }
  return <form className="review-form" onSubmit={submit}>
    <label>Collection name
      <input required maxLength={60} value={name} onChange={event => setName(event.target.value)} />
    </label>
    <button type="submit" disabled={disabled || !name.trim()}>Create collection</button>
  </form>;
}
