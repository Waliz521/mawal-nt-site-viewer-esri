export default function PanelSection({
  title,
  subtitle,
  className = '',
  children,
  actions = null,
}) {
  return (
    <section className={`panel profile-section ${className}`.trim()}>
      <header className="profile-section-header">
        <div>
          <h2>{title}</h2>
          {subtitle ? <p className="profile-section-subtitle">{subtitle}</p> : null}
        </div>
        {actions}
      </header>
      {children}
    </section>
  );
}