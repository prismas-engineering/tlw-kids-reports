-- CreateEnum
CREATE TYPE "Papel" AS ENUM ('COORDENACAO', 'TEACHER');

-- CreateEnum
CREATE TYPE "Genero" AS ENUM ('F', 'M');

-- CreateEnum
CREATE TYPE "Serie" AS ENUM ('BERCARIO_2', 'MATERNAL_1', 'MATERNAL_2', 'PRE_1', 'PRE_2');

-- CreateEnum
CREATE TYPE "Marca" AS ENUM ('I', 'D', 'C');

-- CreateEnum
CREATE TYPE "StatusAvaliacao" AS ENUM ('NAO_INICIADA', 'RASCUNHO', 'APROVADA');

-- CreateEnum
CREATE TYPE "Mascote" AS ENUM ('CORUJA', 'PASSARO_VERMELHO', 'PASSARO_AZUL');

-- CreateTable
CREATE TABLE "Escola" (
    "id" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "mascote" "Mascote" NOT NULL DEFAULT 'CORUJA',
    "criadaEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Escola_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Usuario" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "assinatura" TEXT,
    "papel" "Papel" NOT NULL,
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Usuario_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TokenLogin" (
    "id" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "usuarioId" TEXT NOT NULL,
    "expiraEm" TIMESTAMP(3) NOT NULL,
    "usadoEm" TIMESTAMP(3),
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TokenLogin_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Turma" (
    "id" TEXT NOT NULL,
    "escolaId" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "serie" "Serie" NOT NULL,
    "ano" INTEGER NOT NULL,
    "semestre" INTEGER NOT NULL,
    "teacherId" TEXT,
    "temas" TEXT[],
    "acoes" TEXT[],
    "resumoSemestre" TEXT NOT NULL DEFAULT '',
    "criadaEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Turma_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Aluno" (
    "id" TEXT NOT NULL,
    "escolaId" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "apelido" TEXT NOT NULL,
    "genero" "Genero" NOT NULL,
    "nascimento" TIMESTAMP(3),
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Aluno_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Matricula" (
    "id" TEXT NOT NULL,
    "alunoId" TEXT NOT NULL,
    "turmaId" TEXT NOT NULL,
    "horas" INTEGER NOT NULL,
    "aproveitamento" INTEGER,
    "notas" TEXT[],
    "fichaIniciadaEm" TIMESTAMP(3),
    "fichaConcluidaEm" TIMESTAMP(3),
    "avaliacaoStatus" "StatusAvaliacao" NOT NULL DEFAULT 'NAO_INICIADA',
    "avaliacaoParagrafos" TEXT[],
    "avaliacaoAprovadaEm" TIMESTAMP(3),
    "aprovadaPor" TEXT,
    "atualizadaEm" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Matricula_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MarcacaoBncc" (
    "matriculaId" TEXT NOT NULL,
    "codigo" TEXT NOT NULL,
    "marca" "Marca" NOT NULL,

    CONSTRAINT "MarcacaoBncc_pkey" PRIMARY KEY ("matriculaId","codigo")
);

-- CreateTable
CREATE TABLE "RespostaChecklist" (
    "matriculaId" TEXT NOT NULL,
    "chave" TEXT NOT NULL,
    "marcado" BOOLEAN NOT NULL,
    "opcoes" TEXT[],

    CONSTRAINT "RespostaChecklist_pkey" PRIMARY KEY ("matriculaId","chave")
);

-- CreateTable
CREATE TABLE "TextoPadrao" (
    "chave" TEXT NOT NULL,
    "texto" TEXT NOT NULL,
    "atualizadoEm" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TextoPadrao_pkey" PRIMARY KEY ("chave")
);

-- CreateTable
CREATE TABLE "RascunhoIA" (
    "id" TEXT NOT NULL,
    "matriculaId" TEXT NOT NULL,
    "modelo" TEXT NOT NULL,
    "entrada" JSONB NOT NULL,
    "paragrafos" TEXT[],
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RascunhoIA_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Usuario_email_key" ON "Usuario"("email");

-- CreateIndex
CREATE UNIQUE INDEX "TokenLogin_tokenHash_key" ON "TokenLogin"("tokenHash");

-- CreateIndex
CREATE INDEX "TokenLogin_usuarioId_idx" ON "TokenLogin"("usuarioId");

-- CreateIndex
CREATE INDEX "Turma_teacherId_idx" ON "Turma"("teacherId");

-- CreateIndex
CREATE UNIQUE INDEX "Turma_escolaId_nome_ano_semestre_key" ON "Turma"("escolaId", "nome", "ano", "semestre");

-- CreateIndex
CREATE INDEX "Aluno_escolaId_idx" ON "Aluno"("escolaId");

-- CreateIndex
CREATE INDEX "Matricula_turmaId_idx" ON "Matricula"("turmaId");

-- CreateIndex
CREATE UNIQUE INDEX "Matricula_alunoId_turmaId_key" ON "Matricula"("alunoId", "turmaId");

-- CreateIndex
CREATE INDEX "RascunhoIA_matriculaId_idx" ON "RascunhoIA"("matriculaId");

-- AddForeignKey
ALTER TABLE "TokenLogin" ADD CONSTRAINT "TokenLogin_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Turma" ADD CONSTRAINT "Turma_escolaId_fkey" FOREIGN KEY ("escolaId") REFERENCES "Escola"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Turma" ADD CONSTRAINT "Turma_teacherId_fkey" FOREIGN KEY ("teacherId") REFERENCES "Usuario"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Aluno" ADD CONSTRAINT "Aluno_escolaId_fkey" FOREIGN KEY ("escolaId") REFERENCES "Escola"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Matricula" ADD CONSTRAINT "Matricula_alunoId_fkey" FOREIGN KEY ("alunoId") REFERENCES "Aluno"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Matricula" ADD CONSTRAINT "Matricula_turmaId_fkey" FOREIGN KEY ("turmaId") REFERENCES "Turma"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MarcacaoBncc" ADD CONSTRAINT "MarcacaoBncc_matriculaId_fkey" FOREIGN KEY ("matriculaId") REFERENCES "Matricula"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RespostaChecklist" ADD CONSTRAINT "RespostaChecklist_matriculaId_fkey" FOREIGN KEY ("matriculaId") REFERENCES "Matricula"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RascunhoIA" ADD CONSTRAINT "RascunhoIA_matriculaId_fkey" FOREIGN KEY ("matriculaId") REFERENCES "Matricula"("id") ON DELETE CASCADE ON UPDATE CASCADE;
