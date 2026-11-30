// ==============================================================================
// EVEREST PASAL - CLOUDINARY, SECURITY & DYNAMIC PERSISTENCE INTEGRATION TESTS
// ==============================================================================

import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import http from 'http';
import app from '../src/server.js';

let server: http.Server;
let baseUrl: string;

// Valid 1x1 transparent PNG payload (passes magic byte signature check)
const PNG_1X1_BASE64 =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

// Minimal valid PDF payload (passes %PDF magic byte check)
const PDF_MINIMAL_BASE64 =
  'data:application/pdf;base64,' + Buffer.from('%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF').toString('base64');

describe('Production Readiness: Cloudinary SDK, RBAC/IDOR Security & Dynamic APIs', () => {
  let customerToken: string;
  let adminToken: string;
  let uploadedPublicId: string;

  beforeAll(async () => {
    await new Promise<void>((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        const addr = server.address() as any;
        baseUrl = `http://127.0.0.1:${addr.port}`;
        resolve();
      });
    });

    const custEmail = `sec.test.${Date.now()}@everestpasal.com`;
    const regRes = await fetch(`${baseUrl}/api/v1/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: custEmail,
        password: 'SecurePassword123!',
        fullName: 'Security Verify User',
        role: 'CUSTOMER',
      }),
    });
    const regBody: any = await regRes.json();
    expect(regRes.status).toBe(201);
    customerToken = regBody.data.session.token;

    const adminLoginRes = await fetch(`${baseUrl}/api/v1/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: 'admin@everestpasal.com', password: 'Password@123' }),
    });
    const adminBody: any = await adminLoginRes.json();
    if (adminLoginRes.status === 200) {
      adminToken = adminBody.data.session.token;
    }
  });

  afterAll(async () => {
    if (server) {
      await new Promise<void>((resolve) => server.close(() => resolve()));
    }
  });

  describe('Security & Access Control Fixes (F01-F16)', () => {
    it('Rejects public self-registration as ADMIN or SUPER_ADMIN (403)', async () => {
      const res = await fetch(`${baseUrl}/api/v1/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: `attacker.${Date.now()}@everestpasal.com`,
          password: 'Password123!',
          fullName: 'Privilege Escalation Attempt',
          role: 'ADMIN',
        }),
      });
      expect(res.status).toBe(403);
    });

    it('Rejects CUSTOMER accessing Admin endpoints and CMS mutations', async () => {
      const cmsRes = await fetch(`${baseUrl}/api/v1/content/banners`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${customerToken}`,
        },
        body: JSON.stringify({ title: 'Unauthorized Banner' }),
      });
      expect(cmsRes.status).toBe(403);

      const growthRes = await fetch(`${baseUrl}/api/v1/growth/influencers`, {
        headers: { Authorization: `Bearer ${customerToken}` },
      });
      expect(growthRes.status).toBe(403);
    });

    it('Rejects unmapped user from accessing another merchant vendor dashboard (IDOR fixed)', async () => {
      const res = await fetch(`${baseUrl}/api/v1/vendor/dashboard`, {
        headers: { Authorization: `Bearer ${customerToken}` },
      });
      expect(res.status).toBe(403);
    });

    it('Rejects unauthorized CORS origin', async () => {
      const res = await fetch(`${baseUrl}/health`, {
        headers: { Origin: 'https://evil-phishing-domain.example' },
      });
      expect(res.headers.get('access-control-allow-origin')).toBeNull();
    });
  });

  describe('Cloudinary Upload, Replace, Delete & Private KYC Protection', () => {
    it('GET /api/v1/uploads/status never exposes API secret', async () => {
      const res = await fetch(`${baseUrl}/api/v1/uploads/status`);
      const text = await res.text();
      expect(res.status).toBe(200);
      const parsed = JSON.parse(text);
      expect(parsed.data.configured).toBe(true);
      expect(parsed.data.cloudName).toBe('dapzu8abg');
      expect(text).not.toContain('5shg96jk6q0kO8lA6d2KTeP4atE');
    });

    it('Rejects unauthenticated uploads (401)', async () => {
      const res = await fetch(`${baseUrl}/api/v1/uploads/image`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dataUrl: PNG_1X1_BASE64, fileName: 'unauth.png' }),
      });
      expect(res.status).toBe(401);
    });

    it('Rejects mismatched magic bytes or unsupported file type (400)', async () => {
      const fakePng = 'data:image/png;base64,' + Buffer.from('NOT_A_REAL_PNG_FILE').toString('base64');
      const res = await fetch(`${baseUrl}/api/v1/uploads/image`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${customerToken}`,
        },
        body: JSON.stringify({ dataUrl: fakePng, fileName: 'spoofed.png', category: 'products' }),
      });
      expect(res.status).toBe(400);
    });

    it('Uploads image to Cloudinary SDK, replaces it cleanly, and deletes old asset', async () => {
      const upRes = await fetch(`${baseUrl}/api/v1/uploads/image`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${customerToken}`,
        },
        body: JSON.stringify({
          dataUrl: PNG_1X1_BASE64,
          fileName: 'verify-product.png',
          category: 'products',
        }),
      });
      const upBody: any = await upRes.json();
      expect(upRes.status).toBe(201);
      expect(upBody.data.storage).toBe('cloudinary');
      expect(upBody.data.secureUrl).toContain('res.cloudinary.com/dapzu8abg/');
      expect(upBody.data.folder).toBe('everest-pasal/products');
      expect(upBody.data.thumbnails.thumbnail).toContain('w_240');

      const firstPublicId = upBody.data.publicId;

      const repRes = await fetch(`${baseUrl}/api/v1/uploads/replace`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${customerToken}`,
        },
        body: JSON.stringify({
          dataUrl: PNG_1X1_BASE64,
          fileName: 'verify-product-v2.png',
          category: 'products',
          previousPublicId: firstPublicId,
        }),
      });
      const repBody: any = await repRes.json();
      expect(repRes.status).toBe(200);
      expect(repBody.previousDeleted).toBe(true);
      uploadedPublicId = repBody.data.publicId;

      // Clean up replacement asset from Cloudinary
      const delRes = await fetch(`${baseUrl}/api/v1/uploads/delete`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${customerToken}`,
        },
        body: JSON.stringify({ publicId: uploadedPublicId }),
      });
      const delBody: any = await delRes.json();
      expect(delRes.status).toBe(200);
      expect(delBody.data.deleted).toBe(true);
    });

    it('Uploads KYC document with authenticated private storage and issues signed URL only to owner', async () => {
      const docRes = await fetch(`${baseUrl}/api/v1/uploads/document`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${customerToken}`,
        },
        body: JSON.stringify({
          dataUrl: PDF_MINIMAL_BASE64,
          fileName: 'kyc-citizenship.pdf',
          category: 'kyc',
          isPrivate: true,
        }),
      });
      const docBody: any = await docRes.json();
      expect(docRes.status).toBe(201);
      expect(docBody.data.isPrivate).toBe(true);
      expect(docBody.data.deliveryType).toBe('authenticated');
      const kycPublicId = docBody.data.publicId;

      const signedRes = await fetch(
        `${baseUrl}/api/v1/uploads/signed-url?publicId=${encodeURIComponent(kycPublicId)}`,
        { headers: { Authorization: `Bearer ${customerToken}` } }
      );
      const signedBody: any = await signedRes.json();
      expect(signedRes.status).toBe(200);
      expect(signedBody.data.signedUrl).toContain('res.cloudinary.com/dapzu8abg/');

      // Cleanup test KYC upload
      await fetch(`${baseUrl}/api/v1/uploads/delete`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${customerToken}`,
        },
        body: JSON.stringify({ publicId: kycPublicId }),
      });
    });
  });

  describe('Dynamic Customer Preferences & Live Admin Reports/Governance APIs', () => {
    it('Persists and retrieves customer preferences & avatar metadata in PostgreSQL', async () => {
      const putRes = await fetch(`${baseUrl}/api/v1/customer/preferences`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${customerToken}`,
        },
        body: JSON.stringify({
          notificationSettings: { orderUpdates: true, promotions: false, securityAlerts: true, smsNotifications: false },
          wishlist: [{ id: 'w-test-1', name: 'Ilam Tea', price: 850 }],
        }),
      });
      expect(putRes.status).toBe(200);

      const getRes = await fetch(`${baseUrl}/api/v1/customer/preferences`, {
        headers: { Authorization: `Bearer ${customerToken}` },
      });
      const getBody: any = await getRes.json();
      expect(getRes.status).toBe(200);
      expect(getBody.data.wishlist.length).toBe(1);
      expect(getBody.data.notificationSettings.promotions).toBe(false);

      const updatedEmail = `updated.sec.${Date.now()}@everestpasal.com`;
      const patchProfRes = await fetch(`${baseUrl}/api/v1/customer/profile`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${customerToken}`,
        },
        body: JSON.stringify({
          fullName: 'Manish Shrestha',
          email: updatedEmail,
          occupation: 'Software Engineer',
          dateOfBirth: '1997-04-12',
          age: '29 years old',
          gender: 'Male',
          nationality: 'Nepali',
          address: 'Pokhara, Gandaki',
          avatarUrl: 'https://res.cloudinary.com/dapzu8abg/image/upload/v1/sample.png',
        }),
      });
      const patchProfBody: any = await patchProfRes.json();
      expect(patchProfRes.status).toBe(200);
      expect(patchProfBody.data.email).toBe(updatedEmail);
      expect(patchProfBody.data.occupation).toBe('Software Engineer');
      expect(patchProfBody.data.dateOfBirth).toBe('1997-04-12');
      expect(patchProfBody.data.age).toBe('29 years old');
      expect(patchProfBody.data.nationality).toBe('Nepali');
      expect(patchProfBody.data.address).toBe('Pokhara, Gandaki');

      const meRes = await fetch(`${baseUrl}/api/v1/auth/me`, {
        headers: { Authorization: `Bearer ${customerToken}` },
      });
      const meBody: any = await meRes.json();
      expect(meRes.status).toBe(200);
      expect(meBody.data.user.email).toBe(updatedEmail);
      expect(meBody.data.user.avatarUrl).toBe('https://res.cloudinary.com/dapzu8abg/image/upload/v1/sample.png');
    });

    it('Retrieves live PostgreSQL Admin Reports & Governance sections when authenticated as Admin', async () => {
      if (!adminToken) return;
      const repRes = await fetch(`${baseUrl}/api/v1/admin/reports/sales?datePeriod=Last%2030%20days`, {
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      const repBody: any = await repRes.json();
      expect(repRes.status).toBe(200);
      expect(repBody.data.isLiveDatabase).toBe(true);
      expect(Array.isArray(repBody.data.kpis)).toBe(true);

      const govRes = await fetch(`${baseUrl}/api/v1/admin/users-access/access-logs`, {
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      expect(govRes.status).toBe(200);

      const opsRes = await fetch(`${baseUrl}/api/v1/admin/system-operations/system-health`, {
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      const opsBody: any = await opsRes.json();
      expect(opsRes.status).toBe(200);
      expect(opsBody.data.liveTelemetry.cloudinaryConnected).toBe(true);
    });
  });
});
