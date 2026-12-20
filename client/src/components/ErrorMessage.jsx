export default function ErrorMessage({ children, onRetry }) {
  if (!children) return null;
  return (
    <div className="error" role="alert">
      <span>{children}</span>
      {onRetry && <button type="button" onClick={onRetry}>Try again</button>}
    </div>
  );
}
