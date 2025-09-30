// web/src/components/Avatar.tsx
import React from 'react';

type Props = { user?: any; size?: number; className?: string };

export function getAvatarUrl(
  user: any,
  apiBase = import.meta.env.VITE_API_URL || 'http://localhost:4000'
) {
  if (user?.avatarUrl) return `${apiBase}${user.avatarUrl}`;                 // ex: "/uploads/avatars/xxx.jpg"
  if (user?.avatar) return `${apiBase}/uploads/avatars/${user.avatar}`;      // compat
  if (user?.name)
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(
      user.name
    )}&background=E5E7EB&color=111827`;

  return `https://ui-avatars.com/api/?name=User`;
}

export default function Avatar({ user, size = 36, className = '' }: Props) {
  const primary = getAvatarUrl(user);
  const initials = (user?.name || user?.email || 'U')
    .split(' ')
    .map((p: string) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const fallback = `https://ui-avatars.com/api/?name=${encodeURIComponent(
    initials
  )}&background=random&size=${size * 2}`;

  return (
    <img
      src={primary}
      alt="avatar"
      className={`rounded-full object-cover border ${className}`}
      style={{ width: size, height: size }}
      onError={(e: React.SyntheticEvent<HTMLImageElement>) => {
        e.currentTarget.src = fallback;
      }}
    />
  );
}
