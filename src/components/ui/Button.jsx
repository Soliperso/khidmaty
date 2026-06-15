export default function Button({
  variant = 'primary',
  size = 'md',
  full = false,
  disabled = false,
  loading = false,
  onClick,
  className = '',
  children,
  ...props
}) {
  const variantClass = {
    primary: 'btn-primary',
    amber: 'btn-amber',
    ghost: 'btn-ghost',
  }[variant] || 'btn-primary';

  const sizeClass = {
    sm: 'btn-sm',
    md: '',
  }[size] || '';

  const fullClass = full ? 'btn-full' : '';

  return (
    <button
      className={`btn ${variantClass} ${sizeClass} ${fullClass} ${className}`}
      disabled={disabled || loading}
      onClick={onClick}
      {...props}
    >
      {loading ? '...' : children}
    </button>
  );
}
