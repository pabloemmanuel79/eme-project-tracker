import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const demoTasks = [
  {
    number: 1,
    modulo: "API",
    subSeccion: "Seguridad",
    actividad: "Configurar JWT",
    responsable: "Ana",
    estado: "EN_PROGRESO",
    fechaLimite: new Date("2026-02-18T00:00:00.000Z"),
    fechaLimiteRaw: "Mie 18/02",
    notas: "Seed demo task 1",
  },
  {
    number: 2,
    modulo: "Frontend",
    subSeccion: "Dashboard",
    actividad: "Graficos de avance",
    responsable: "Juan",
    estado: "PENDIENTE",
    fechaLimite: new Date("2026-02-20T00:00:00.000Z"),
    fechaLimiteRaw: "Vie 20/02",
    notas: "Seed demo task 2",
  },
  {
    number: 3,
    modulo: "Gestion",
    subSeccion: "Reporte",
    actividad: "Validar tablero de proyecto",
    responsable: "Pedro",
    estado: "BLOQUEADA",
    fechaLimite: null,
    fechaLimiteRaw: "Por definir",
    notas: "Seed demo task 3",
  },
];

export async function seedTasks() {
  const existing = await prisma.task.count();
  if (existing > 0) {
    console.log(`[seed] Skip: DB already has ${existing} tasks.`);
    return;
  }

  for (const task of demoTasks) {
    await prisma.task.create({ data: task });
  }

  console.log(`[seed] Inserted ${demoTasks.length} demo tasks.`);
}

export async function disconnectSeedClient() {
  await prisma.$disconnect();
}

const runDirectly = process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, "/"));

if (runDirectly) {
  seedTasks()
    .catch((error) => {
      console.error("[seed] Error:", error);
      process.exitCode = 1;
    })
    .finally(async () => {
      await disconnectSeedClient();
    });
}
