import { prisma, query, execute } from '../db.js';

async function main() {
  const companyCode = 'EP_NEPAL';
  console.log('--- SEEDING EP_GROWTH REAL POSTGRESQL TABLES ---');

  // 1. Creators
  const creators = [
    { name: 'Asha Shrestha', handle: '@asha.styles', email: 'asha.styles@everestpasal.com', phone: '+977 9841200001', platform: 'Instagram', audience: 125000, er: 4.8, city: 'Kathmandu' },
    { name: 'Sanjay Tamang', handle: '@sanjayexplores', email: 'sanjay.t@everestpasal.com', phone: '+977 9841200002', platform: 'TikTok', audience: 210000, er: 6.2, city: 'Pokhara' },
    { name: 'Pratik Karki', handle: '@pratiktech', email: 'pratik.k@everestpasal.com', phone: '+977 9841200003', platform: 'YouTube', audience: 84000, er: 5.1, city: 'Lalitpur' },
    { name: 'Riya Gurung', handle: '@riya.daily', email: 'riya.g@everestpasal.com', phone: '+977 9841200004', platform: 'TikTok', audience: 168000, er: 5.7, city: 'Kathmandu' },
    { name: 'Nisha Rai', handle: '@nisha.home', email: 'nisha.r@everestpasal.com', phone: '+977 9841200005', platform: 'Instagram', audience: 62000, er: 4.3, city: 'Dharan' },
    { name: 'Bikash Thapa', handle: '@bikashreviews', email: 'bikash.reviews@everestpasal.com', phone: '+977 9841200006', platform: 'YouTube', audience: 95000, er: 3.8, city: 'Butwal' },
    { name: 'Sujan Maharjan', handle: '@sujan.living', email: 'sujan.m@everestpasal.com', phone: '+977 9841200007', platform: 'Instagram', audience: 38000, er: 4.6, city: 'Bhaktapur', status: 'PAUSED' },
    { name: 'Puja Adhikari', handle: '@puja.finds', email: 'puja.a@everestpasal.com', phone: '+977 9841200008', platform: 'TikTok', audience: 45000, er: 5.4, city: 'Chitwan' },
  ];

  // 2. Campaigns
  const campaigns = [
    { code: 'CMP-2026-01', name: 'Tihar Glow 2026', type: 'SEASONAL_FESTIVAL', budget: 250000, validFrom: '2026-10-01', validTo: '2026-11-15' },
    { code: 'CMP-2026-02', name: 'Tech Week', type: 'CATEGORY_PROMO', budget: 150000, validFrom: '2026-10-01', validTo: '2026-10-31' },
    { code: 'CMP-2026-03', name: 'Everyday Essentials', type: 'EVERGREEN', budget: 100000, validFrom: '2026-10-01', validTo: '2026-11-30' },
    { code: 'CMP-2026-04', name: '11.11 Mega Deals', type: 'MEGA_CAMPAIGN', budget: 300000, validFrom: '2026-11-08', validTo: '2026-11-12' },
    { code: 'CMP-2026-05', name: 'Winter Ready', type: 'SEASONAL_FESTIVAL', budget: 200000, validFrom: '2026-11-20', validTo: '2026-12-15' },
  ];

  const campaignMap = new Map<string, string>();
  for (const cmp of campaigns) {
    const existing = await query<any>(
      `SELECT id FROM ep_growth.tb_ep_growth_campaign_campaign_master WHERE company_code = $1 AND campaign_name = $2 LIMIT 1;`,
      [companyCode, cmp.name]
    );
    if (existing.length > 0) {
      campaignMap.set(cmp.name, existing[0].id);
    } else {
      const ins = await query<any>(
        `INSERT INTO ep_growth.tb_ep_growth_campaign_campaign_master (
          id, company_code, campaign_code, campaign_name, campaign_type, valid_from, valid_to, budget_amount, active, publish, created_at
        ) VALUES (
          gen_random_uuid(), $1, $2, $3, $4, $5::timestamptz, $6::timestamptz, $7, true, true, clock_timestamp()
        ) RETURNING id;`,
        [companyCode, cmp.code, cmp.name, cmp.type, cmp.validFrom, cmp.validTo, cmp.budget]
      );
      campaignMap.set(cmp.name, ins[0].id);
    }
  }
  console.log(`✓ Campaigns seeded: ${campaignMap.size}`);

  // 3. Influencers
  const influencerMap = new Map<string, string>();
  for (let i = 0; i < creators.length; i++) {
    const c = creators[i];
    let userRow = await query<any>(
      `SELECT id FROM ep_identity.tb_ep_identity_user_user_master WHERE email = $1 LIMIT 1;`,
      [c.email]
    );
    let userId = userRow[0]?.id;
    if (!userId) {
      const userCode = `USR-INF-${Date.now().toString().slice(-4)}${i}`;
      const newUser = await query<any>(
        `INSERT INTO ep_identity.tb_ep_identity_user_user_master (
          id, company_code, user_code, email, mobile_no, display_name, user_type, email_verified, mobile_verified, active, publish, created_at
        ) VALUES (
          gen_random_uuid(), $1, $2, $3, $4, $5, 'INFLUENCER', true, true, true, true, clock_timestamp()
        ) RETURNING id;`,
        [companyCode, userCode, c.email, c.phone, c.name]
      );
      userId = newUser[0].id;
    }

    const campaignId = campaignMap.get(i < 2 ? 'Tihar Glow 2026' : i < 4 ? 'Tech Week' : 'Everyday Essentials');
    const platformsJson = {
      platform: c.platform,
      handle: c.handle,
      audience: c.audience,
      category: i % 2 === 0 ? 'Beauty & Lifestyle' : 'Tech & Everyday',
      engagementRate: c.er,
      commissionRate: 5,
      city: c.city,
      campaign_id: campaignId,
    };

    const infCode = `INF-100${i + 1}`;
    let infRow = await query<any>(
      `SELECT id FROM ep_growth.tb_ep_growth_influencer_influencer_master WHERE company_code = $1 AND influencer_code = $2 LIMIT 1;`,
      [companyCode, infCode]
    );
    let infId = infRow[0]?.id;
    if (!infId) {
      const insInf = await query<any>(
        `INSERT INTO ep_growth.tb_ep_growth_influencer_influencer_master (
          id, company_code, influencer_code, user_id, display_name, platforms_json, status, active, publish, created_at
        ) VALUES (
          gen_random_uuid(), $1, $2, $3::uuid, $4, $5::jsonb, $6, true, true, clock_timestamp()
        ) RETURNING id;`,
        [companyCode, infCode, userId, c.name, JSON.stringify(platformsJson), c.status || 'ACTIVE']
      );
      infId = insInf[0].id;
    }
    influencerMap.set(c.name, infId);

    // Seed Referral Code
    const refCode = c.handle.replace(/[@_.]/g, '').toUpperCase().slice(0, 8) + '10';
    await execute(
      `INSERT INTO ep_growth.tb_ep_growth_referral_referral_code_master (
        id, company_code, referral_code, campaign_id, owner_type, owner_id, valid_from, valid_to, active, publish, created_at
      ) VALUES (
        gen_random_uuid(), $1, $2, $3::uuid, 'INFLUENCER', $4::uuid, clock_timestamp(), clock_timestamp() + interval '1 year', true, true, clock_timestamp()
      ) ON CONFLICT DO NOTHING;`,
      [companyCode, refCode, campaignId, infId]
    );

    // Seed Tracking Link
    const linkCode = `ep.link/${c.handle.replace('@', '')}`;
    await execute(
      `INSERT INTO ep_growth.tb_ep_growth_track_tracking_link_master (
        id, company_code, link_code, campaign_id, owner_type, owner_id, target_url, utm_json, active, publish, created_at
      ) VALUES (
        gen_random_uuid(), $1, $2, $3::uuid, 'INFLUENCER', $4::uuid, $5, $6::jsonb, true, true, clock_timestamp()
      ) ON CONFLICT DO NOTHING;`,
      [
        companyCode,
        linkCode,
        campaignId,
        infId,
        `https://everestpasal.com?utm_source=${c.platform.toLowerCase()}&utm_medium=influencer&utm_campaign=tihar2026`,
        JSON.stringify({ clicks: 400 + i * 85, platform: c.platform, er: c.er }),
      ]
    );
  }
  console.log(`✓ Influencers seeded: ${influencerMap.size}`);

  // 4. Agents
  const agents = [
    { code: 'AGT-1001', name: 'Sujan Karki', email: 'sujan.k@everestpasal.com', phone: '+977 9841234101', city: 'Kathmandu', status: 'ACTIVE' },
    { code: 'AGT-1002', name: 'Nirmala Rai', email: 'nirmala.r@everestpasal.com', phone: '+977 9841234102', city: 'Pokhara', status: 'ACTIVE' },
    { code: 'AGT-1003', name: 'Bikash Thapa', email: 'bikash.t@everestpasal.com', phone: '+977 9841234103', city: 'Biratnagar', status: 'ACTIVE' },
    { code: 'AGT-1004', name: 'Pratik Shrestha', email: 'pratik.s@everestpasal.com', phone: '+977 9841234104', city: 'Lalitpur', status: 'ACTIVE' },
    { code: 'AGT-1005', name: 'Sunita Sharma', email: 'sunita.s@everestpasal.com', phone: '+977 9841234105', city: 'Butwal', status: 'ACTIVE' },
    { code: 'AGT-1006', name: 'Deepak Adhikari', email: 'deepak.a@everestpasal.com', phone: '+977 9841234106', city: 'Dharan', status: 'ACTIVE' },
    { code: 'AGT-1007', name: 'Aakash Tamang', email: 'aakash.t@everestpasal.com', phone: '+977 9841234107', city: 'Bhaktapur', status: 'SUSPENDED' },
  ];

  for (let j = 0; j < agents.length; j++) {
    const ag = agents[j];
    let userRow = await query<any>(
      `SELECT id FROM ep_identity.tb_ep_identity_user_user_master WHERE email = $1 LIMIT 1;`,
      [ag.email]
    );
    let userId = userRow[0]?.id;
    if (!userId) {
      const userCode = `USR-AGT-${Date.now().toString().slice(-4)}${j}`;
      const newUser = await query<any>(
        `INSERT INTO ep_identity.tb_ep_identity_user_user_master (
          id, company_code, user_code, email, mobile_no, display_name, user_type, email_verified, mobile_verified, active, publish, created_at
        ) VALUES (
          gen_random_uuid(), $1, $2, $3, $4, $5, 'AGENT', true, true, true, true, clock_timestamp()
        ) RETURNING id;`,
        [companyCode, userCode, ag.email, ag.phone, ag.name]
      );
      userId = newUser[0].id;
    }

    await execute(
      `INSERT INTO ep_growth.tb_ep_growth_agent_agent_master (
        id, company_code, agent_code, user_id, agent_type, city_code, status, active, publish, created_at
      ) VALUES (
        gen_random_uuid(), $1, $2, $3::uuid, 'COMMUNITY_AGENT', $4, $5, true, true, clock_timestamp()
      ) ON CONFLICT DO NOTHING;`,
      [companyCode, ag.code, userId, ag.city, ag.status]
    );
  }
  console.log(`✓ Agents seeded: ${agents.length}`);

  // 5. Seed some sample attributions & commissions linking existing orders
  const sampleOrders = await query<any>(
    `SELECT id, order_no, grand_total FROM ep_commerce.tb_ep_commerce_ord_order_master WHERE company_code = $1 LIMIT 8;`,
    [companyCode]
  );
  const allInfluencers = await query<any>(
    `SELECT id FROM ep_growth.tb_ep_growth_influencer_influencer_master WHERE company_code = $1 LIMIT 8;`,
    [companyCode]
  );
  const allCampaigns = await query<any>(
    `SELECT id FROM ep_growth.tb_ep_growth_campaign_campaign_master WHERE company_code = $1 LIMIT 5;`,
    [companyCode]
  );
  const allCodes = await query<any>(
    `SELECT id, owner_id FROM ep_growth.tb_ep_growth_referral_referral_code_master WHERE company_code = $1 LIMIT 8;`,
    [companyCode]
  );

  if (sampleOrders.length > 0 && allInfluencers.length > 0) {
    for (let k = 0; k < Math.min(sampleOrders.length, allInfluencers.length); k++) {
      const ord = sampleOrders[k];
      const inf = allInfluencers[k];
      const cmp = allCampaigns[k % allCampaigns.length];
      const cod = allCodes[k % allCodes.length];

      const attrRes = await query<any>(
        `INSERT INTO ep_growth.tb_ep_growth_attr_attribution_txn (
          id, company_code, fiscal_year_code, order_id, campaign_id, referral_code_id,
          attributed_owner_type, attributed_owner_id, attributed_at, model, active, publish, created_at
        ) VALUES (
          gen_random_uuid(), $1, 'FY2026-27', $2::uuid, $3::uuid, $4::uuid,
          'INFLUENCER', $5::uuid, clock_timestamp() - interval '${k * 2} days', 'LAST_TOUCH', true, true, clock_timestamp()
        ) RETURNING id;`,
        [companyCode, ord.id, cmp?.id || null, cod?.id || null, inf.id]
      );

      const netRev = Number(ord.grand_total) || (3000 + k * 800);
      const commAmt = Math.round(netRev * 0.05);

      await execute(
        `INSERT INTO ep_growth.tb_ep_growth_commission_commission_event_txn (
          id, company_code, fiscal_year_code, attribution_id, order_id, beneficiary_type,
          beneficiary_id, eligible_amount, commission_amount, status, active, publish, created_at
        ) VALUES (
          gen_random_uuid(), $1, 'FY2026-27', $2::uuid, $3::uuid, 'INFLUENCER',
          $4::uuid, $5, $6, $7, true, true, clock_timestamp()
        );`,
        [
          companyCode,
          attrRes[0].id,
          ord.id,
          inf.id,
          netRev,
          commAmt,
          k === 0 ? 'NEEDS_APPROVAL' : k === 1 ? 'APPROVED' : 'PAID',
        ]
      );
    }
    console.log(`✓ Sample attributions & commissions seeded: ${sampleOrders.length}`);
  }

  console.log('--- ALL EP_GROWTH REAL POSTGRESQL TABLES READY ---');
  process.exit(0);
}

main().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
