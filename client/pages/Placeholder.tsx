import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/i18n";

export default function Placeholder({ title, description }: { title: string; description?: string }) {
  const { t } = useTranslation();
  return (
    <div className="container py-16">
      <div className="mx-auto max-w-2xl text-center">
        <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
        <p className="mt-2 text-muted-foreground">
          {description || t("placeholder_text")}
        </p>
        <div className="mt-6">
          <Button asChild>
            <Link to="/">{t("back_home")}</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
