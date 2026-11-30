import {
  CalendarDays,
  ChartColumn,
  GraduationCap,
  LayoutDashboard,
  Megaphone,
  Package,
  Sparkles,
  SquareCheckBig,
  SquareKanban,
  Target,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";

export type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  soon?: boolean;
};

export type NavGroup = {
  title: string;
  items: NavItem[];
};

/** Menú principal. Las secciones marcadas como "soon" llegan en fases posteriores. */
export const navGroups: NavGroup[] = [
  {
    title: "General",
    items: [{ href: "/panel", label: "Panel", icon: LayoutDashboard }],
  },
  {
    title: "CRM",
    items: [
      { href: "/pipeline", label: "Pipeline", icon: SquareKanban },
      { href: "/contactos", label: "Contactos", icon: Users },
      { href: "/tareas", label: "Tareas", icon: SquareCheckBig },
    ],
  },
  {
    title: "Equipo",
    items: [
      { href: "/objetivos", label: "KPIs y objetivos", icon: Target },
      { href: "/calendario", label: "Calendario", icon: CalendarDays },
    ],
  },
  {
    title: "Marketing",
    items: [
      { href: "/automatizaciones", label: "Automatizaciones", icon: Megaphone },
      { href: "/estudio-ia", label: "Estudio de contenido IA", icon: Sparkles },
    ],
  },
  {
    title: "Próximamente",
    items: [
      { href: "/finanzas", label: "Finanzas", icon: Wallet, soon: true },
      { href: "/formaciones", label: "Formaciones", icon: GraduationCap, soon: true },
      { href: "/inventario", label: "Inventario", icon: Package, soon: true },
      { href: "/informes", label: "Informes", icon: ChartColumn, soon: true },
    ],
  },
];
