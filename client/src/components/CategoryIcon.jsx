import { Backpack, BookOpen, GlassWater, IdCard, KeyRound, Shapes, Smartphone, Wallet } from 'lucide-react';

const ICONS = {
  'id-card': IdCard,
  phone: Smartphone,
  wallet: Wallet,
  books: BookOpen,
  bottle: GlassWater,
  keys: KeyRound,
  bag: Backpack,
  other: Shapes,
};

export function CategoryIcon({ category, className = 'w-6 h-6' }) {
  const Icon = ICONS[category] || Shapes;
  return <Icon className={className} aria-hidden="true" />;
}