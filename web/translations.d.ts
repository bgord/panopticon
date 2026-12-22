import type en from "../infra/translations/en.json";

declare module "@bgord/ui" {
  interface TranslationsRegistry {
    key: keyof typeof en;
  }
}
