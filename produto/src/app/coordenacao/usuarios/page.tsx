import Link from "next/link";
import { exigirCoordenacao } from "@/server/sessao";
import { db } from "@/server/db";
import Usuarios from "./Usuarios";
import s from "../coord.module.css";

export default async function UsuariosPage() {
  const eu = await exigirCoordenacao();
  const usuarios = await db.usuario.findMany({ orderBy: [{ ativo: "desc" }, { nome: "asc" }] });
  return (
    <main className="page" style={{ maxWidth: 900 }}>
      <p className={s.crumb}><Link href="/coordenacao">← Coordenação</Link></p>
      <h1 className={s.titulo}>Usuários</h1>
      <p className="muted">Quem tem acesso entra com um link enviado ao e-mail cadastrado. Desativar tira o acesso na hora.</p>
      <Usuarios
        euId={eu.id}
        usuarios={usuarios.map((u) => ({ id: u.id, email: u.email, nome: u.nome, assinatura: u.assinatura, papel: u.papel, ativo: u.ativo }))}
      />
    </main>
  );
}
