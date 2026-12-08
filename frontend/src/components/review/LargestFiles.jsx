import { bytesOf, formatStorage, fileKind } from '../../utils/storageReport';
export function LargestFiles({ documents, onOpen, limit }) {
  const rows = documents.slice(0, limit);
  return <section>
    <h4>Largest visible files</h4>
    {!rows.length && <p>No files match the selected group.</p>}
    <ol className="storage-files">
      {rows.map(doc => <li key={doc.id}>
        <button type="button" onClick={() => onOpen(doc.id)}>{doc.title}</button>
        <small>{fileKind(doc)} · {formatStorage(bytesOf(doc))}</small>
      </li>)}
    </ol>
  </section>;
}
