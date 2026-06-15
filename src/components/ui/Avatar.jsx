import { avatarColor, initials } from '../../data.js';

export default function Avatar({ id, name, src, size = 'md', className = '' }) {
  const sizeClass = {
    sm: 'w-8 h-8 text-sm',
    md: 'w-12 h-12 text-base',
    lg: 'w-16 h-16 text-lg',
  }[size] || 'w-12 h-12 text-base';

  if (src) {
    return (
      <img
        src={src}
        alt={name}
        loading="lazy"
        className={`avatar avatar-img ${sizeClass} ${className}`}
      />
    );
  }

  return (
    <span
      className={`avatar ${sizeClass} ${className}`}
      style={{ background: avatarColor(id) }}
    >
      {initials(name)}
    </span>
  );
}
