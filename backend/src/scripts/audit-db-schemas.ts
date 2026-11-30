import { prisma } from '../db.js';

async function main() {
  const res: any = await prisma.$queryRaw`
    SELECT table_schema, table_name 
    FROM information_schema.tables 
    WHERE table_schema LIKE 'ep_%' 
    ORDER BY table_schema, table_name;
  `;

  console.log(`TOTAL TABLES IN EP_* SCHEMAS: ${res.length}`);

  const bySchema: Record<string, string[]> = {};
  for (const r of res) {
    bySchema[r.table_schema] = bySchema[r.table_schema] || [];
    bySchema[r.table_schema].push(r.table_name);
  }

  for (const [schema, tables] of Object.entries(bySchema)) {
    console.log(`\n=== SCHEMA: ${schema} (${tables.length} tables) ===`);
    tables.forEach((t) => console.log(`  - ${t}`));
  }

  process.exit(0);
}

main().catch((err) => {
  console.error('Audit failed:', err);
  process.exit(1);
});
