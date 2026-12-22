import { Cookies, useLanguage, useTranslations } from "@bgord/ui";
import { useRouter } from "@tanstack/react-router";
import { SupportedLanguages } from "../../modules/supported-languages";
import { rootRoute } from "../router";
import { Select } from "./select";

export function LanguageSelector() {
  const router = useRouter();
  const language = useLanguage();
  const t = useTranslations();

  return (
    <Select
      defaultValue={language}
      onChange={async (event) => {
        Cookies.set("language", event.target.value);
        await router.invalidate({ filter: (r) => r.routeId === rootRoute.id, sync: true });
      }}
    >
      {SupportedLanguages.map((language) => (
        <option key={language} value={language}>
          {t(`profile.change_language.${language}.value`)}
        </option>
      ))}
    </Select>
  );
}
