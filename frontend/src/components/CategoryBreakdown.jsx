export function CategoryBreakdown({ categories, total }) {
  return <section><h4>Categories on this page</h4>
    {!categories.length && <p>No documents.</p>}
    <ul className="tool-list">{categories.map(([name,count]) => <li key={name}>
      <span>{name}</span><progress aria-label={`${name}: ${count} documents`} max={Math.max(1,total)} value={count}/><strong>{count}</strong>
    </li>)}</ul>
  </section>;
}
