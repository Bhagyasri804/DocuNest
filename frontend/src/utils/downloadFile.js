export function filenameFromHeader(header, fallback = 'document') {
  const encoded = header?.match(/filename\*=UTF-8''([^;]+)/i)?.[1];
  let name = fallback;
  if (encoded) {
    try { name = decodeURIComponent(encoded); } catch { /* use fallback */ }
  } else {
    name = header?.match(/filename="([^"]+)"/i)?.[1] || header?.match(/filename=([^;]+)/i)?.[1] || fallback;
  }
  return String(name).replace(/[\\/\x00-\x1f:*?"<>|]/g, '_').slice(0, 220) || 'document';
}
export async function downloadFile(url, token, fallback, signal) {
  if (!token) throw new Error('Please sign in to download files.');
  const response = await fetch(url, { headers: { Authorization: `Bearer ${token}` }, signal: signal || AbortSignal.timeout(120000) });
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || `Download failed (${response.status}).`);
  }
  const blob = await response.blob();
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = objectUrl;
  anchor.download = filenameFromHeader(response.headers.get('Content-Disposition'), fallback);
  document.body.appendChild(anchor);
  try { anchor.click(); } finally {
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(objectUrl), 10000);
  }
  return blob.size;
}
