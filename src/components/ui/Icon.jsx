import {
  Wrench,
  Zap,
  Palette,
  Wind,
  Brush,
  Building2,
  Layers,
  Hammer,
  Leaf,
  Car,
  Monitor,
  BookOpen,
} from 'lucide-react';

// Named imports keep the rest of lucide-react out of the bundle
const ICONS = {
  Wrench,
  Zap,
  Palette,
  Wind,
  Brush,
  Building2,
  Layers,
  Hammer,
  Leaf,
  Car,
  Monitor,
  BookOpen,
};

export default function Icon({ name, size = 24, strokeWidth = 1.8, className = '' }) {
  const IconComponent = ICONS[name];
  if (!IconComponent) return null;
  return <IconComponent size={size} strokeWidth={strokeWidth} className={className} />;
}
