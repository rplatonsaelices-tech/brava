import { redirect } from "next/navigation";

/** La raíz lleva al panel; si no hay sesión, el proxy redirige al acceso. */
export default function Home() {
  redirect("/panel");
}
