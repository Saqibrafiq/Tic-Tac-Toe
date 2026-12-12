import { BarChart3, Play, Settings, Sparkles } from 'lucide-react';

/** The main navigation, in order. */
export const NAV_ITEMS = [
  { to: '/play', label: 'nav.play', icon: Play },
  { to: '/insight', label: 'nav.insight', icon: Sparkles },
  { to: '/stats', label: 'nav.stats', icon: BarChart3 },
  { to: '/settings', label: 'nav.settings', icon: Settings },
] as const;
