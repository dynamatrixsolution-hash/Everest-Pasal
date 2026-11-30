import { prisma } from '../db.js';

async function main() {
  const tables = [
    { schema: 'ep_growth', table: 'tb_ep_growth_agent_agent_master' },
    { schema: 'ep_growth', table: 'tb_ep_growth_influencer_influencer_master' },
    { schema: 'ep_growth', table: 'tb_ep_growth_campaign_campaign_master' },
    { schema: 'ep_growth', table: 'tb_ep_growth_attr_attribution_txn' },
    { schema: 'ep_growth', table: 'tb_ep_growth_referral_referral_code_master' },
    { schema: 'ep_growth', table: 'tb_ep_growth_track_tracking_link_master' },
    { schema: 'ep_growth', table: 'tb_ep_growth_commission_commission_event_txn' },
  ];

  for (const t of tables) {
    const cols: any = await prisma.$queryRawUnsafe(`
      SELECT column_name, data_type, is_nullable, column_default
      FROM information_schema.columns
      WHERE table_schema = '${t.schema}' AND table_name = '${t.table}'
      ORDER BY ordinal_position;
    `);

    const count: any = await prisma.$queryRawUnsafe(`
      SELECT count(*)::int as cnt FROM ${t.schema}.${t.table};
    `);

    console.log(`\n==============================================`);
    console.log(`TABLE: ${t.schema}.${t.table} (Rows: ${count[0]?.cnt || 0})`);
    console.log(`==============================================`);
    cols.forEach((c: any) => {
      console.log(`  ${c.column_name} (${c.data_type}${c.is_nullable === 'NO' ? ', NOT NULL' : ''})`);
    });
  }

  process.exit(0);
}

main().catch((err) => {
  console.error('Audit columns failed:', err);
  process.exit(1);
});
