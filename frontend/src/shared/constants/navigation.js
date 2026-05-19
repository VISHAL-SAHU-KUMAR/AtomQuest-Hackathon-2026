import { ClipboardCheck, FileDown, Home, ShieldCheck, Target, Users } from 'lucide-react';

export const navigationItems = [
  { to: '/', label: 'Dashboard', icon: Home },
  { to: '/goals', label: 'Goals', icon: Target },
  { to: '/check-ins', label: 'Check-ins', icon: ClipboardCheck },
  { to: '/reports', label: 'Reports', icon: FileDown, roles: ['MANAGER', 'ADMIN'] },
  { to: '/users', label: 'Users', icon: Users, roles: ['ADMIN'] },
  { to: '/audit', label: 'Audit Trail', icon: ShieldCheck, roles: ['ADMIN'] },
];

