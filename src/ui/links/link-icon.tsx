import {
  BookOpenIcon,
  BroadcastIcon,
  CalendarBlankIcon,
  CameraIcon,
  ChurchIcon,
  ClockIcon,
  CrossIcon,
  FacebookLogoIcon,
  HandHeartIcon,
  InstagramLogoIcon,
  LinkSimpleIcon,
  MapPinIcon,
  NewspaperIcon,
  PhoneIcon,
  StarIcon,
  UsersThreeIcon,
  WhatsappLogoIcon,
  YoutubeLogoIcon,
} from "@phosphor-icons/react/dist/ssr";

export const LINK_ICON_OPTIONS = [
  { value: "", label: "Sem ícone" },
  { value: "church", label: "Igreja / Paróquia" },
  { value: "clock", label: "Horários" },
  { value: "broadcast", label: "Transmissão ao vivo" },
  { value: "calendar", label: "Agenda / Eventos" },
  { value: "camera", label: "Fotos / Álbuns" },
  { value: "newspaper", label: "Notícias" },
  { value: "hand-heart", label: "Caridade / ABIMC" },
  { value: "cross", label: "Liturgia / Fé" },
  { value: "book-open", label: "Formação / Catequese" },
  { value: "users", label: "Pastorais e Comunidades" },
  { value: "map-pin", label: "Localização" },
  { value: "phone", label: "Telefone / Secretaria" },
  { value: "whatsapp", label: "WhatsApp" },
  { value: "instagram", label: "Instagram" },
  { value: "facebook", label: "Facebook" },
  { value: "youtube", label: "YouTube" },
  { value: "star", label: "Destaque" },
  { value: "link", label: "Link geral" },
] as const;

export function LinkIcon({
  name,
  className = "size-5 shrink-0",
}: {
  readonly name?: string;
  readonly className?: string;
}) {
  switch (name) {
    case "church":
      return (
        <ChurchIcon aria-hidden="true" weight="light" className={className} />
      );
    case "clock":
      return (
        <ClockIcon aria-hidden="true" weight="light" className={className} />
      );
    case "broadcast":
      return (
        <BroadcastIcon
          aria-hidden="true"
          weight="light"
          className={className}
        />
      );
    case "calendar":
      return (
        <CalendarBlankIcon
          aria-hidden="true"
          weight="light"
          className={className}
        />
      );
    case "camera":
      return (
        <CameraIcon aria-hidden="true" weight="light" className={className} />
      );
    case "newspaper":
      return (
        <NewspaperIcon
          aria-hidden="true"
          weight="light"
          className={className}
        />
      );
    case "hand-heart":
      return (
        <HandHeartIcon
          aria-hidden="true"
          weight="light"
          className={className}
        />
      );
    case "cross":
      return (
        <CrossIcon aria-hidden="true" weight="light" className={className} />
      );
    case "book-open":
      return (
        <BookOpenIcon aria-hidden="true" weight="light" className={className} />
      );
    case "users":
      return (
        <UsersThreeIcon
          aria-hidden="true"
          weight="light"
          className={className}
        />
      );
    case "map-pin":
      return (
        <MapPinIcon aria-hidden="true" weight="light" className={className} />
      );
    case "phone":
      return (
        <PhoneIcon aria-hidden="true" weight="light" className={className} />
      );
    case "whatsapp":
      return (
        <WhatsappLogoIcon
          aria-hidden="true"
          weight="light"
          className={className}
        />
      );
    case "instagram":
      return (
        <InstagramLogoIcon
          aria-hidden="true"
          weight="light"
          className={className}
        />
      );
    case "facebook":
      return (
        <FacebookLogoIcon
          aria-hidden="true"
          weight="light"
          className={className}
        />
      );
    case "youtube":
      return (
        <YoutubeLogoIcon
          aria-hidden="true"
          weight="light"
          className={className}
        />
      );
    case "star":
      return (
        <StarIcon aria-hidden="true" weight="light" className={className} />
      );
    case "link":
      return (
        <LinkSimpleIcon
          aria-hidden="true"
          weight="light"
          className={className}
        />
      );
    default:
      return null;
  }
}
