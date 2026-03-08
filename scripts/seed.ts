import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { cases } from "../lib/db/schema";

const client = postgres(process.env.DATABASE_URL!);
const db = drizzle(client);

const seedData = [
  {
    clientName: "Maria Silva Santos",
    phone: "(11) 98765-4321",
    processNumber: "0001234-56.2025.8.26.0100",
    folderNumber: "ADV-2025-001",
    notes: "Cliente aguardando audiência marcada para março.",
  },
  {
    clientName: "João Pedro Oliveira",
    phone: "(21) 97654-3210",
    processNumber: "0005678-90.2024.8.19.0001",
    folderNumber: "ADV-2024-047",
    notes: "Processo em fase de recurso. Prazo até 15/03.",
  },
  {
    clientName: "Ana Carolina Ferreira",
    phone: "(31) 99876-5432",
    processNumber: "0009012-34.2025.8.13.0024",
    folderNumber: "ADV-2025-012",
    notes: "",
  },
  {
    clientName: "Carlos Eduardo Lima",
    phone: "(41) 91234-5678",
    processNumber: "0003456-78.2024.8.16.0001",
    folderNumber: "ADV-2024-089",
    notes: "Sentença favorável. Aguardando trânsito em julgado.",
  },
  {
    clientName: "Fernanda Souza Costa",
    phone: "(51) 98765-1234",
    processNumber: "0007890-12.2025.8.21.0001",
    folderNumber: "ADV-2025-023",
    notes: "Primeira consulta realizada. Documentos pendentes.",
  },
];

async function seed() {
  console.log("Seeding database...");
  await db.insert(cases).values(seedData);
  console.log(`Inserted ${seedData.length} cases.`);
  await client.end();
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
