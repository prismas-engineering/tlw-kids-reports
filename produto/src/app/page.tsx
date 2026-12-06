import { redirect } from "next/navigation";
import { TURMA } from "@/data/turma-exemplo";

export default function Home() {
  redirect(`/turmas/${TURMA.id}`);
}
