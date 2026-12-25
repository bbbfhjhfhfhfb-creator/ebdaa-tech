export function BrandLogo({ onClick, compact = false }) {
  return (
    <div className="brand-lockup" onClick={onClick} role="button" tabIndex={0}>
      <div className="brand-mark" aria-hidden="true">&lt;/&gt;</div>
      {!compact && (
        <div className="brand-text">
          <strong>إبداع تك</strong>
          <span>EBDaa Tech</span>
        </div>
      )}
    </div>
  );
}
