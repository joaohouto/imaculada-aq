import Link from "next/link";
import { InfoIcon, WarningCircleIcon } from "@phosphor-icons/react/dist/ssr";
import type { BannerDto } from "@/server/schemas/banner-link.schema";

export function SiteBanner({
  banners,
}: {
  readonly banners: readonly BannerDto[];
}) {
  if (banners.length === 0) {
    return null;
  }

  return (
    <div className="space-y-1">
      {banners.map((banner) => {
        const isAlert = banner.tone === "alert";
        const isExternal =
          banner.href?.startsWith("http://") ||
          banner.href?.startsWith("https://");

        return (
          <div
            key={banner.id}
            role={isAlert ? "alert" : "status"}
            data-surface="dark"
            className={
              isAlert
                ? "bg-[var(--color-alerta)] text-[var(--color-branco)]"
                : "bg-[var(--color-azul-profundo)] text-[var(--color-branco)]"
            }
          >
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-2.5 px-4 py-3 text-center text-sm font-semibold sm:px-6 sm:text-base">
              {isAlert ? (
                <WarningCircleIcon
                  aria-hidden="true"
                  weight="light"
                  className="size-5 shrink-0"
                />
              ) : (
                <InfoIcon
                  aria-hidden="true"
                  weight="light"
                  className="size-5 shrink-0 text-[var(--color-ouro-claro)]"
                />
              )}
              <span>{banner.text}</span>
              {banner.href &&
                (isExternal ? (
                  <a
                    href={banner.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline underline-offset-4"
                  >
                    Saiba mais
                  </a>
                ) : (
                  <Link
                    href={banner.href}
                    className="underline underline-offset-4"
                  >
                    Saiba mais
                  </Link>
                ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
