import { useOnlineStatus } from '../hooks/useOnlineStatus';
export function ConnectionNotice({ onRetry }) {
  const online = useOnlineStatus();
  if (online) return null;
  return <div className="workspace-tool connection-notice" role="status">
    <strong>You are offline.</strong> Existing information may be out of date. Reconnect before saving or downloading files.
    <button className="btn" onClick={onRetry}>Retry loading</button>
  </div>;
}
