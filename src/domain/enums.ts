export const USER_ROLES = [
  "admin",
  "secretary",
  "liturgy",
  "pascom",
  "coordinator",
] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const USER_STATUSES = ["invited", "active", "disabled"] as const;
export type UserStatus = (typeof USER_STATUSES)[number];

export const AUDIT_ACTIONS = [
  "create",
  "update",
  "publish",
  "unpublish",
  "archive",
  "restore",
  "delete",
  "login_denied",
] as const;
export type AuditAction = (typeof AUDIT_ACTIONS)[number];

export const PASTORAL_KINDS = ["pastoral", "movement", "service"] as const;
export type PastoralKind = (typeof PASTORAL_KINDS)[number];

export const CLERGY_ROLES = [
  "parish_priest",
  "parochial_vicar",
  "deacon",
] as const;
export type ClergyRole = (typeof CLERGY_ROLES)[number];

export const SCHEDULE_ENTRY_TYPES = [
  "mass",
  "confession",
  "office",
  "visit",
  "adoration",
] as const;
export type ScheduleEntryType = (typeof SCHEDULE_ENTRY_TYPES)[number];

export const SCHEDULE_TAGS = ["adoration_after_communion"] as const;
export type ScheduleTag = (typeof SCHEDULE_TAGS)[number];

export const SCHEDULE_EXCEPTION_MODES = ["replace", "add", "cancel"] as const;
export type ScheduleExceptionMode = (typeof SCHEDULE_EXCEPTION_MODES)[number];

export const LIVESTREAM_OVERRIDE_STATUSES = ["cancelled"] as const;
export type LivestreamOverrideStatus =
  (typeof LIVESTREAM_OVERRIDE_STATUSES)[number];

export const EVENT_CATEGORIES = ["parish", "pastoral", "diocesan"] as const;
export type EventCategory = (typeof EVENT_CATEGORIES)[number];

export const EVENT_OCCURRENCE_STATUSES = [
  "to_confirm",
  "confirmed",
  "cancelled",
] as const;
export type EventOccurrenceStatus = (typeof EVENT_OCCURRENCE_STATUSES)[number];

export const POST_CATEGORIES = [
  "news",
  "notice",
  "abimc",
  "liturgy",
  "other",
] as const;
export type PostCategory = (typeof POST_CATEGORIES)[number];

export const CONTENT_STATUSES = ["draft", "published", "archived"] as const;
export type ContentStatus = (typeof CONTENT_STATUSES)[number];

export const BANNER_TONES = ["info", "alert"] as const;
export type BannerTone = (typeof BANNER_TONES)[number];

export const PERMISSION_ACTIONS = [
  "read",
  "create",
  "update",
  "publish",
  "unpublish",
  "archive",
  "delete",
] as const;
export type PermissionAction = (typeof PERMISSION_ACTIONS)[number];

export const PERMISSION_RESOURCES = [
  "user",
  "site_settings",
  "schedule",
  "livestream_override",
  "banner",
  "link_item",
  "event",
  "post",
  "album",
  "community",
  "clergy",
  "pastoral",
  "media",
  "audit_log",
] as const;
export type PermissionResourceType = (typeof PERMISSION_RESOURCES)[number];
