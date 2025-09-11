import { Link, NavLink, useInRouterContext } from "react-router-dom";
import { Leaf, Menu, X, LineChart, CloudSun, FileText, Sprout, Home, MapPin } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useTranslation } from "@/i18n";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function SiteHeader() {
  const [open, setOpen] = useState(false);
  const { t, locale, setLocale } = useTranslation();
  const inRouter = useInRouterContext();

  const NavItem = ({ to, label, icon: Icon }: { to: string; label: string; icon: any }) => {
    if (!inRouter) {
      return (
        <a
          href={to}
          onClick={() => setOpen(false)}
          className={cn(
            "flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors",
            "hover:bg-accent hover:text-accent-foreground",
            "text-foreground/80",
          )}
        >
          <Icon className="size-4" />
          <span>{label}</span>
        </a>
      );
    }
    return (
      <NavLink
        to={to}
        onClick={() => setOpen(false)}
        className={({ isActive }) =>
          cn(
            "flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors",
            "hover:bg-accent hover:text-accent-foreground",
            isActive ? "bg-accent text-accent-foreground" : "text-foreground/80",
          )
        }
      >
        <Icon className="size-4" />
        <span>{label}</span>
      </NavLink>
    );
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          {inRouter ? (
            <Link to="/" className="flex items-center gap-2 font-bold">
              <img
                src="/AI Aaranya AI.jpg"
                alt="Aaranya AI Logo"
                className="h-9 w-9 sm:h-10 sm:w-10 rounded-md object-contain ring-1 ring-emerald-300/50"
              />
              <span className="font-extrabold leading-tight text-base sm:text-lg md:text-xl md:hidden truncate max-w-[140px] sm:max-w-none">Aaranya AI</span>
              <span className="font-extrabold leading-tight hidden md:inline text-lg md:text-xl">Aaranya AI</span>
            </Link>
          ) : (
            <a href="/" className="flex items-center gap-2 font-bold">
              <img
                src="/AI Aaranya AI.jpg"
                alt="Aaranya AI Logo"
                className="h-9 w-9 sm:h-10 sm:w-10 rounded-md object-contain ring-1 ring-emerald-300/50"
              />
              <span className="font-extrabold leading-tight text-base sm:text-lg md:text-xl md:hidden truncate max-w-[140px] sm:max-w-none">Aaranya AI</span>
              <span className="font-extrabold leading-tight hidden md:inline text-lg md:text-xl">Aaranya AI</span>
            </a>
          )}
        </div>

        <nav className="hidden items-center gap-1 md:flex">
          <NavItem to="/" label={t("home")} icon={Home} />
          <NavItem to="/dashboard" label={t("dashboard")} icon={LineChart} />
          <NavItem to="/lands" label={t("lands")} icon={MapPin} />
          <NavItem to="/soil" label={t("soil")} icon={Sprout} />
          <NavItem to="/crop-health" label={t("crop")} icon={Leaf} />
          <NavItem to="/weather" label={t("weather")} icon={CloudSun} />
          <NavItem to="/reports" label={t("reports")} icon={FileText} />
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <Select value={locale} onValueChange={(v) => setLocale(v as any)}>
            <SelectTrigger className="w-[110px]">
              <SelectValue placeholder={t("language")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="en">English</SelectItem>
              <SelectItem value="hi">हिंदी</SelectItem>
              <SelectItem value="mr">मराठी</SelectItem>
            </SelectContent>
          </Select>
          {inRouter ? (
            <Button asChild>
              <Link to="/dashboard">{t("openDashboard")}</Link>
            </Button>
          ) : (
            <Button asChild>
              <a href="/dashboard">{t("openDashboard")}</a>
            </Button>
          )}
        </div>

        <button
          className="md:hidden inline-flex items-center justify-center rounded-md p-2 hover:bg-accent"
          aria-label="Toggle menu"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="size-6" /> : <Menu className="size-6" />}
        </button>
      </div>

      {/* Mobile drawer */}
      {open && (
        <div className="md:hidden border-t bg-background">
          <div className="container py-3 grid gap-2">
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">{t("language")}:</span>
              <Select value={locale} onValueChange={(v) => setLocale(v as any)}>
                <SelectTrigger className="w-[140px]"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="en">English</SelectItem>
                  <SelectItem value="hi">हिंदी</SelectItem>
                  <SelectItem value="mr">मराठी</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <NavItem to="/" label={t("home")} icon={Home} />
            <NavItem to="/dashboard" label={t("dashboard")} icon={LineChart} />
            <NavItem to="/lands" label={t("lands")} icon={MapPin} />
            <NavItem to="/soil" label={t("soil")} icon={Sprout} />
            <NavItem to="/crop-health" label={t("crop")} icon={Leaf} />
            <NavItem to="/weather" label={t("weather")} icon={CloudSun} />
            <NavItem to="/reports" label={t("reports")} icon={FileText} />
            <div className="pt-2">
              {inRouter ? (
                <Button asChild className="w-full">
                  <Link to="/dashboard">{t("openDashboard")}</Link>
                </Button>
              ) : (
                <Button asChild className="w-full">
                  <a href="/dashboard">{t("openDashboard")}</a>
                </Button>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
