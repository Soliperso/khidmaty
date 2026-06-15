import Icon from './Icon.jsx';

export default function EmptyState({ icon, title, description, action }) {
  return (
    <div className="empty-state">
      {icon && <div className="empty-icon">{typeof icon === 'string' ? <Icon name={icon} size={48} /> : icon}</div>}
      <h3>{title}</h3>
      <p>{description}</p>
      {action && (
        <button className="btn btn-amber" onClick={action.onClick}>
          {action.label}
        </button>
      )}
    </div>
  );
}
