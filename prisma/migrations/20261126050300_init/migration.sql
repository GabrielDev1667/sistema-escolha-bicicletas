-- CreateTable
CREATE TABLE "usuarios" (
    "id" SERIAL NOT NULL,
    "email" TEXT NOT NULL,
    "senha" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "criado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "usuarios_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "bicicletas" (
    "codigo_bicicleta" TEXT NOT NULL,
    "quadro_bicicleta" TEXT NOT NULL,
    "cor_bicicleta" TEXT NOT NULL,
    "disponivel" BOOLEAN NOT NULL DEFAULT true,
    "criado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "bicicletas_pkey" PRIMARY KEY ("codigo_bicicleta")
);

-- CreateTable
CREATE TABLE "interessados" (
    "id_interessado" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,
    "fone" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "altura" DOUBLE PRECISION NOT NULL,
    "criado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "interessados_pkey" PRIMARY KEY ("id_interessado")
);

-- CreateTable
CREATE TABLE "escolhas" (
    "id_escolha" SERIAL NOT NULL,
    "data_escolha" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id_interessado" INTEGER NOT NULL,
    "codigo_bicicleta" TEXT NOT NULL,

    CONSTRAINT "escolhas_pkey" PRIMARY KEY ("id_escolha")
);

-- CreateIndex
CREATE UNIQUE INDEX "usuarios_email_key" ON "usuarios"("email");

-- CreateIndex
CREATE UNIQUE INDEX "interessados_email_key" ON "interessados"("email");

-- AddForeignKey
ALTER TABLE "escolhas" ADD CONSTRAINT "escolhas_id_interessado_fkey" FOREIGN KEY ("id_interessado") REFERENCES "interessados"("id_interessado") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "escolhas" ADD CONSTRAINT "escolhas_codigo_bicicleta_fkey" FOREIGN KEY ("codigo_bicicleta") REFERENCES "bicicletas"("codigo_bicicleta") ON DELETE RESTRICT ON UPDATE CASCADE;
