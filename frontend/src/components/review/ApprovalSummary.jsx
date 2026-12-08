export function ApprovalSummary({ counts, status, onStatus }) {
  return <div className="extra-actions"><button type="button" aria-pressed={status === 'all'} onClick={() => onStatus('all')}>All</button>
    {counts.map(([state,count]) => <button type="button" key={state} aria-pressed={status === state} onClick={() => onStatus(state)}>{state} ({count})</button>)}
  </div>;
}
