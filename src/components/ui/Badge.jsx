export default function Badge({ variant = 'tag', children, className = '' }) {
  const variantClass = {
    verified: 'badge-verified',
    tag: 'tag',
    kicker: 'kicker',
  }[variant] || 'tag';

  return <span className={`${variantClass} ${className}`}>{children}</span>;
}
