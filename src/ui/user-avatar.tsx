"use client";

import * as React from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export interface UserAvatarProps {
  readonly name: string;
  readonly avatarUrl?: string | null;
  readonly size?: "sm" | "default" | "lg";
  readonly className?: string;
}

function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter((p) => p.length > 0);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0] ?? ""}${parts[parts.length - 1]![0] ?? ""}`.toUpperCase();
}

export function UserAvatar({
  name,
  avatarUrl,
  size = "default",
  className = "",
}: UserAvatarProps) {
  const [failedUrl, setFailedUrl] = React.useState<string | null>(null);
  const showImage = Boolean(avatarUrl) && failedUrl !== avatarUrl;

  return (
    <Avatar size={size} className={`overflow-hidden ${className}`}>
      {showImage ? (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={avatarUrl ?? undefined}
          alt={`Foto de ${name}`}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setFailedUrl(avatarUrl ?? null)}
          className="aspect-square size-full rounded-none object-cover"
        />
      ) : (
        <AvatarFallback className="bg-[var(--color-azul-mariano)] text-xs font-bold text-[var(--color-branco)]">
          {getInitials(name)}
        </AvatarFallback>
      )}
    </Avatar>
  );
}
