/**
 * Datos de ejemplo para el prototipo.
 * En la Fase 0/1 se sustituirán por datos reales de la base de datos (Supabase),
 * separados por empresa.
 */

export const company = {
  name: "Estudio Lumen",
  plan: "BRAVA Pro",
};

export const currentUser = {
  name: "Laura Martín",
  role: "Administradora",
  initials: "LM",
};

/** Facturación mensual en euros (últimos 12 meses) */
export const monthlyRevenue = [
  { month: "Dic", value: 18400 },
  { month: "Ene", value: 16900 },
  { month: "Feb", value: 19800 },
  { month: "Mar", value: 22100 },
  { month: "Abr", value: 21400 },
  { month: "May", value: 24600 },
  { month: "Jun", value: 26900 },
  { month: "Jul", value: 25200 },
  { month: "Ago", value: 23800 },
  { month: "Sep", value: 28700 },
  { month: "Oct", value: 31500 },
  { month: "Nov", value: 34200 },
];

export const kpis = [
  {
    label: "Facturación del mes",
    value: "34.200 €",
    change: 8.6,
    hint: "vs. octubre",
  },
  {
    label: "Valor del pipeline",
    value: "128.450 €",
    change: 12.1,
    hint: "42 oportunidades abiertas",
  },
  {
    label: "Tasa de cierre",
    value: "27 %",
    change: -2.3,
    hint: "últimos 90 días",
  },
  {
    label: "Nuevos leads",
    value: "186",
    change: 15.4,
    hint: "este mes",
  },
];

export type Stage = {
  id: string;
  name: string;
};

export const pipelineStages: Stage[] = [
  { id: "nuevo", name: "Nuevo lead" },
  { id: "contactado", name: "Contactado" },
  { id: "propuesta", name: "Propuesta enviada" },
  { id: "negociacion", name: "Negociación" },
  { id: "ganado", name: "Ganado" },
];

export type Deal = {
  id: string;
  title: string;
  company: string;
  value: number;
  owner: string;
  stage: string;
  daysInStage: number;
};

export const deals: Deal[] = [
  { id: "d1", title: "Mentoría 6 meses", company: "Café Origen", value: 4800, owner: "LM", stage: "nuevo", daysInStage: 1 },
  { id: "d2", title: "Lanzamiento curso online", company: "Yoga Raíz", value: 9600, owner: "JR", stage: "nuevo", daysInStage: 3 },
  { id: "d3", title: "Pack automatizaciones", company: "Clínica Alba", value: 6200, owner: "AP", stage: "contactado", daysInStage: 2 },
  { id: "d4", title: "Implantación CRM", company: "Nodo Startup", value: 12500, owner: "LM", stage: "contactado", daysInStage: 6 },
  { id: "d5", title: "Campaña Black Friday", company: "Moda Sur", value: 7300, owner: "JR", stage: "propuesta", daysInStage: 4 },
  { id: "d6", title: "Programa de formación", company: "Academia Norte", value: 18900, owner: "AP", stage: "propuesta", daysInStage: 9 },
  { id: "d7", title: "Retainer marketing", company: "Óptica Brillo", value: 3600, owner: "LM", stage: "negociacion", daysInStage: 5 },
  { id: "d8", title: "Embudo de ventas", company: "Fintech Kora", value: 15400, owner: "JR", stage: "negociacion", daysInStage: 2 },
  { id: "d9", title: "Consultoría anual", company: "Panadería Trigo", value: 8400, owner: "AP", stage: "ganado", daysInStage: 0 },
];

export type Task = {
  id: string;
  title: string;
  owner: string;
  due: string;
  priority: "alta" | "media" | "baja";
  done: boolean;
  related?: string;
};

export const tasks: Task[] = [
  { id: "t1", title: "Llamar a Fintech Kora para cerrar condiciones", owner: "JR", due: "Hoy, 10:30", priority: "alta", done: false, related: "Embudo de ventas" },
  { id: "t2", title: "Enviar propuesta revisada a Academia Norte", owner: "AP", due: "Hoy, 12:00", priority: "alta", done: false, related: "Programa de formación" },
  { id: "t3", title: "Preparar informe mensual de KPIs", owner: "LM", due: "Hoy, 17:00", priority: "media", done: false },
  { id: "t4", title: "Revisar secuencia de emails de bienvenida", owner: "LM", due: "Mañana", priority: "media", done: false },
  { id: "t5", title: "Onboarding de Panadería Trigo", owner: "AP", due: "Mañana", priority: "baja", done: true, related: "Consultoría anual" },
  { id: "t6", title: "Grabar vídeo para la campaña de diciembre", owner: "JR", due: "Viernes", priority: "baja", done: false },
];

export type TeamMember = {
  initials: string;
  name: string;
  department: string;
  goalLabel: string;
  current: number;
  target: number;
  unit: string;
  tasksDone: number;
  tasksTotal: number;
};

export const team: TeamMember[] = [
  { initials: "LM", name: "Laura Martín", department: "Dirección", goalLabel: "Facturación mensual", current: 34200, target: 40000, unit: "€", tasksDone: 18, tasksTotal: 22 },
  { initials: "JR", name: "Javier Ruiz", department: "Ventas", goalLabel: "Cierres del mes", current: 7, target: 10, unit: "cierres", tasksDone: 24, tasksTotal: 31 },
  { initials: "AP", name: "Ana Pérez", department: "Ventas", goalLabel: "Reuniones agendadas", current: 21, target: 25, unit: "reuniones", tasksDone: 15, tasksTotal: 17 },
  { initials: "MG", name: "Marta Gil", department: "Marketing", goalLabel: "Leads generados", current: 186, target: 220, unit: "leads", tasksDone: 12, tasksTotal: 19 },
];

export const departmentGoals = [
  { department: "Ventas", label: "Cerrar 25.000 € en nuevas cuentas", progress: 68 },
  { department: "Marketing", label: "Bajar el coste por lead a 9 €", progress: 54 },
  { department: "Atención al cliente", label: "Responder en menos de 2 h", progress: 91 },
];

export type CalendarEvent = {
  id: string;
  day: number; // 0 = lunes
  start: number; // hora decimal, 9.5 = 9:30
  end: number;
  title: string;
  owner: string;
  department: "Ventas" | "Marketing" | "Dirección";
};

export const weekDays = ["Lun 30", "Mar 1", "Mié 2", "Jue 3", "Vie 4"];

export const calendarEvents: CalendarEvent[] = [
  { id: "e1", day: 0, start: 9, end: 10, title: "Reunión semanal de equipo", owner: "LM", department: "Dirección" },
  { id: "e2", day: 0, start: 10.5, end: 11, title: "Llamada Fintech Kora", owner: "JR", department: "Ventas" },
  { id: "e3", day: 1, start: 12, end: 13, title: "Demo Academia Norte", owner: "AP", department: "Ventas" },
  { id: "e4", day: 1, start: 16, end: 17, title: "Planificación de contenidos", owner: "MG", department: "Marketing" },
  { id: "e5", day: 2, start: 9.5, end: 10.5, title: "Revisión de campañas", owner: "MG", department: "Marketing" },
  { id: "e6", day: 3, start: 11, end: 12.5, title: "Onboarding Panadería Trigo", owner: "AP", department: "Ventas" },
  { id: "e7", day: 4, start: 13, end: 14, title: "Comité de dirección", owner: "LM", department: "Dirección" },
  { id: "e8", day: 4, start: 15, end: 16, title: "Seguimiento Moda Sur", owner: "JR", department: "Ventas" },
];

export const automations = [
  { name: "Bienvenida a nuevos leads", channel: "Email", trigger: "Nuevo contacto en el formulario", sent: 1240, rate: "48 % aperturas", active: true },
  { name: "Recordatorio de cita", channel: "WhatsApp", trigger: "24 h antes de la reunión", sent: 312, rate: "96 % leídos", active: true },
  { name: "Seguimiento de propuesta", channel: "Email", trigger: "Propuesta sin respuesta en 3 días", sent: 87, rate: "31 % respuestas", active: true },
  { name: "Respuesta automática a DMs", channel: "Instagram", trigger: "Mensaje con la palabra «info»", sent: 455, rate: "62 % clics", active: false },
];

export const contacts = [
  { name: "Carmen Vidal", company: "Café Origen", email: "carmen@cafeorigen.es", stage: "Nuevo lead", value: 4800, source: "Instagram" },
  { name: "Diego Navarro", company: "Nodo Startup", email: "diego@nodostartup.com", stage: "Contactado", value: 12500, source: "Web" },
  { name: "Lucía Romero", company: "Academia Norte", email: "lucia@academianorte.es", stage: "Propuesta enviada", value: 18900, source: "Referido" },
  { name: "Pablo Herrera", company: "Fintech Kora", email: "pablo@kora.io", stage: "Negociación", value: 15400, source: "LinkedIn" },
  { name: "Sofía Castro", company: "Yoga Raíz", email: "sofia@yogaraiz.com", stage: "Nuevo lead", value: 9600, source: "WhatsApp" },
  { name: "Andrés Molina", company: "Panadería Trigo", email: "andres@trigo.es", stage: "Ganado", value: 8400, source: "Evento" },
];

export const euro = (n: number) =>
  new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
    useGrouping: "always",
  }).format(n);
