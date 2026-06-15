export default function Card({ as: Component = 'div', onClick, className = '', children, ...props }) {
  const baseClass = 'card';

  if (Component === 'button') {
    return (
      <button className={`${baseClass} ${className}`} onClick={onClick} {...props}>
        {children}
      </button>
    );
  }

  return (
    <Component className={`${baseClass} ${className}`} {...props}>
      {children}
    </Component>
  );
}
