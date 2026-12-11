import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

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
  return (
    <Avatar size={size} className={className}>
      {avatarUrl ? (
        <AvatarImage
          src={avatarUrl}
          alt={`Foto de ${name}`}
          referrerPolicy="no-referrer"
        />
      ) : null}
      <AvatarFallback className="bg-[var(--color-azul-mariano)] text-xs font-bold text-[var(--color-branco)]">
        {getInitials(name)}
      </AvatarFallback>
    </Avatar>
  );
}
