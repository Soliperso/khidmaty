export default function StarRating({ rating, showNum = false, size = 'md' }) {
  const full = Math.floor(rating);
  const hasHalf = rating % 1 >= 0.5;
  const empty = 5 - full - (hasHalf ? 1 : 0);

  const sizeClass = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-base',
  }[size] || 'text-sm';

  return (
    <span className={`stars ${sizeClass}`} aria-label={`${rating} / 5`}>
      {'★'.repeat(full)}
      {hasHalf && '⭐'}
      {'☆'.repeat(empty)}
      {showNum && <span className="ml-1 font-bold">{rating.toFixed(1)}</span>}
    </span>
  );
}
