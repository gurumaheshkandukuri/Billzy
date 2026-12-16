import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["en", "te", "hi"],
  defaultLocale: "en",
});

export type Locale = (typeof routing.locales)[number];
