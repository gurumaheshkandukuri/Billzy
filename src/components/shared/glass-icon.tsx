"use client";

import {
  Barcode,
  Calculator,
  CalendarCheck,
  ChartLineUp,
  ChatText,
  ClockCounterClockwise,
  Coins,
  Copy,
  CurrencyInr,
  FilePlus,
  Gear,
  Hash,
  Hourglass,
  House,
  Minus,
  Package,
  PencilSimple,
  Phone,
  Plus,
  PlusCircle,
  Receipt,
  SealCheck,
  ShareNetwork,
  ShieldCheck,
  Storefront,
  Tag,
  Trash,
  TrendUp,
  UserCircle,
  UserPlus,
  Users,
  UsersThree,
  WhatsappLogo,
  type Icon as PhosphorIcon,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

export type GlassIconTone =
  | "neutral"
  | "emerald"
  | "gold"
  | "teal"
  | "whatsapp"
  | "sms"
  | "danger";

export type GlassIconName =
  | "house"
  | "receipt"
  | "package"
  | "users"
  | "gear"
  | "plus-circle"
  | "file-plus"
  | "currency-inr"
  | "hash"
  | "calculator"
  | "seal-check"
  | "history"
  | "storefront"
  | "tag"
  | "barcode"
  | "edit"
  | "trash"
  | "user-circle"
  | "users-three"
  | "phone"
  | "user-plus"
  | "hourglass"
  | "chat-text"
  | "trend-up"
  | "calendar-check"
  | "coins"
  | "chart-line-up"
  | "shield-check"
  | "whatsapp"
  | "share"
  | "copy"
  | "minus"
  | "plus";

const ICON_MAP: Record<GlassIconName, PhosphorIcon> = {
  house: House,
  receipt: Receipt,
  package: Package,
  users: Users,
  gear: Gear,
  "plus-circle": PlusCircle,
  "file-plus": FilePlus,
  "currency-inr": CurrencyInr,
  hash: Hash,
  calculator: Calculator,
  "seal-check": SealCheck,
  history: ClockCounterClockwise,
  storefront: Storefront,
  tag: Tag,
  barcode: Barcode,
  edit: PencilSimple,
  trash: Trash,
  "user-circle": UserCircle,
  "users-three": UsersThree,
  phone: Phone,
  "user-plus": UserPlus,
  hourglass: Hourglass,
  "chat-text": ChatText,
  "trend-up": TrendUp,
  "calendar-check": CalendarCheck,
  coins: Coins,
  "chart-line-up": ChartLineUp,
  "shield-check": ShieldCheck,
  whatsapp: WhatsappLogo,
  share: ShareNetwork,
  copy: Copy,
  minus: Minus,
  plus: Plus,
};

const TONE_CLASS: Record<GlassIconTone, string> = {
  neutral: "border border-white/12 bg-white/5 text-[#9CA3AF]",
  emerald: "border border-[#10B981]/30 bg-[#10B981]/10 text-[#10B981]",
  gold: "border border-[#F59E0B]/30 bg-[#F59E0B]/10 text-[#F59E0B]",
  teal: "border border-[#14B8A6]/30 bg-[#14B8A6]/10 text-[#14B8A6]",
  whatsapp: "border border-[#16A34A]/30 bg-[#16A34A]/10 text-[#16A34A]",
  sms: "border border-[#0284C7]/30 bg-[#0284C7]/10 text-[#0284C7]",
  danger: "border border-[#EF4444]/30 bg-[#EF4444]/10 text-[#EF4444]",
};

const SIZE_CLASS = {
  sm: "size-8 rounded-md",
  md: "size-9 rounded-md",
  lg: "size-10 rounded-md",
} as const;

const ICON_SIZE_CLASS = {
  sm: "size-4",
  md: "size-4",
  lg: "size-5",
} as const;

interface GlassIconProps {
  name: GlassIconName;
  tone?: GlassIconTone;
  size?: "sm" | "md" | "lg";
  weight?: "regular" | "bold" | "fill";
  className?: string;
}

export function GlassIcon({
  name,
  tone = "neutral",
  size = "md",
  weight = "regular",
  className,
}: GlassIconProps) {
  const Icon = ICON_MAP[name];

  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex shrink-0 items-center justify-center",
        TONE_CLASS[tone],
        SIZE_CLASS[size],
        className
      )}
    >
      <Icon weight={weight} className={ICON_SIZE_CLASS[size]} />
    </span>
  );
}
