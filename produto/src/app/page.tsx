import { redirect } from "next/navigation";
import { exigirUsuario } from "@/server/sessao";

// A coordenação começa pela tela de coordenação (com os primeiros passos); a teacher, pelas turmas dela.
export default async function Home() {
  const usuario = await exigirUsuario();
  redirect(usuario.papel === "COORDENACAO" ? "/coordenacao" : "/turmas");
}
