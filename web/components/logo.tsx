import { useTranslations } from "@bgord/ui";
import { Link } from "@tanstack/react-router";

export function Logo() {
  const t = useTranslations();

  return (
    <div className="logo" data-fs="2xl" data-fw="bold" data-ls="wider" data-color="brand-600">
      <Link to="/" data-focus-ring="neutral">
        {t("app.name")}
      </Link>
    </div>
  );
}
