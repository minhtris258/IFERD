import fs from 'fs';

const BASE = process.env.API_BASE_URL || 'http://127.0.0.1:5000/api';
const EMAIL = process.env.TEST_EMAIL || 'director@iferd.vn';
const PASSWORD = process.env.TEST_PASSWORD || 'Iferd@2026';
const USERS_PREFIX = process.env.USERS_PREFIX || '/users'; // đổi thành '/admin/users' nếu index.js mount vậy
const UPLOAD_SAMPLE_PATH = process.env.UPLOAD_SAMPLE_PATH || '';

const ROLE_CREDS = {
  SCIENTIFIC: process.env.SCIENTIFIC_CREDS || '', // dạng "email:password"
  VP_SCIENCE: process.env.VP_SCIENCE_CREDS || '',
  FOUNDING: process.env.FOUNDING_CREDS || '',
  DEPT_RESEARCH: process.env.DEPT_RESEARCH_CREDS || '',
};

const created = { postIds: [], categoryIds: [], userIds: [] };

function makeClient() {
  let cookie = '';
  let accessToken = '';

  async function req(method, path, { body, token, formData, expect = [200, 201] } = {}) {
    const headers = {};
    const auth = token ?? accessToken;
    if (auth) headers.Authorization = `Bearer ${auth}`;
    if (cookie) headers.Cookie = cookie;

    let payload;
    if (formData) {
      payload = formData;
    } else if (body !== undefined) {
      headers['Content-Type'] = 'application/json';
      payload = JSON.stringify(body);
    }

    const res = await fetch(`${BASE}${path}`, {
      method,
      headers,
      body: payload,
      redirect: 'manual',
    });

    const setCookie = res.headers.get('set-cookie');
    if (setCookie) cookie = setCookie.split(';')[0];

    const text = await res.text();
    let json = null;
    try {
      json = JSON.parse(text);
    } catch {}

    if (!expect.includes(res.status)) {
      throw new Error(`${method} ${path} -> ${res.status} (expected ${expect.join('/')}) | ${text.slice(0, 300)}`);
    }
    return { status: res.status, json, text, headers: res.headers, cookie };
  }

  return {
    req,
    getCookie: () => cookie,
    setCookie: (c) => { cookie = c; },
    getToken: () => accessToken,
    setToken: (t) => { accessToken = t; },
  };
}

function parseCred(raw) {
  if (!raw || !raw.includes(':')) return null;
  const idx = raw.indexOf(':');
  return { email: raw.slice(0, idx), password: raw.slice(idx + 1) };
}

async function run() {
  const report = [];
  const check = async (name, fn) => {
    try {
      await fn();
      report.push({ name, ok: true });
    } catch (e) {
      report.push({ name, ok: false, err: e.cause?.code || e.message });
    }
  };

  const dir = makeClient();

  // 1. Health & Auth & Security
  await check('health', () => dir.req('GET', '/health'));
  await check('nosql injection blocked', () =>
    dir.req('POST', '/auth/login', { body: { email: { $ne: '' }, password: 'x' }, expect: [400, 401] })
  );

  await check('login director', async () => {
    const r = await dir.req('POST', '/auth/login', { body: { email: EMAIL, password: PASSWORD }, expect: [200] });
    dir.setToken(r.json?.accessToken);
    if (!dir.getToken()) throw new Error('Missing accessToken');
  });

  await check('auth me', () => dir.req('GET', '/auth/me'));

  let oldRefreshCookie = '';
  await check('refresh rotation + reuse detection', async () => {
    oldRefreshCookie = dir.getCookie();
    if (!oldRefreshCookie) throw new Error('Missing refresh cookie');

    const r1 = await dir.req('POST', '/auth/refresh', { expect: [200] });
    if (r1.json?.accessToken) dir.setToken(r1.json.accessToken);

    // Gửi lại cookie cũ -> kỳ vọng 401 (reuse detection)
    const headers = { Cookie: oldRefreshCookie };
    const res = await fetch(`${BASE}/auth/refresh`, { method: 'POST', headers, redirect: 'manual' });
    if (res.status !== 401) throw new Error(`Expected 401 on reused refresh token, got ${res.status}`);
  });

  // 2. Public & Org & Users
  await check('public categories', () => dir.req('GET', '/public/categories'));
  await check('public departments', () => dir.req('GET', '/public/departments'));
  await check('admin departments', () => dir.req('GET', '/admin/departments'));
  await check('admin roles', () => dir.req('GET', '/admin/roles'));
  await check('users list', () => dir.req('GET', USERS_PREFIX));

  let catId = '';
  await check('categories crud', async () => {
    const c = await dir.req('POST', '/admin/categories', {
      body: { name: `Smoke Cat ${Date.now()}`, description: 'Test' },
    });
    catId = c.json?.data?._id;
    if (!catId) throw new Error('Missing category _id');
    created.categoryIds.push(catId);

    await dir.req('PATCH', `/admin/categories/${catId}`, { body: { description: 'Updated' } });
    await dir.req('GET', '/admin/categories');
  });

  let testUserId = '';
  await check('users create + update + lock', async () => {
    const email = `smoke.${Date.now()}@iferd.vn`;
    const c = await dir.req('POST', USERS_PREFIX, {
      body: {
        fullName: 'Smoke Researcher',
        email,
        password: 'Test@2026',
        roleCode: 'DEPT_EDU_RESEARCH',
        departmentCode: 'DEPT_EDU_RESEARCH',
      },
    });
    testUserId = c.json?.data?._id;
    if (testUserId) created.userIds.push(testUserId);

    await dir.req('PATCH', `${USERS_PREFIX}/${testUserId}`, { body: { status: 'locked' } });
    await dir.req('DELETE', `${USERS_PREFIX}/${testUserId}`);
  });

  // 3. CMS Posts (WP style)
  await check('upload unauth 401', () => dir.req('POST', '/uploads/media', { expect: [401] }));

  if (UPLOAD_SAMPLE_PATH && fs.existsSync(UPLOAD_SAMPLE_PATH)) {
    await check('upload real media', async () => {
      const buf = fs.readFileSync(UPLOAD_SAMPLE_PATH);
      const fd = new FormData();
      fd.append('files', new Blob([buf]), UPLOAD_SAMPLE_PATH.split(/[\\/]/).pop());
      await dir.req('POST', '/uploads/media', { formData: fd, expect: [201] });
    });
  }

  let postId = '';
  let slug = '';
  await check('post create + xss sanitize', async () => {
    const r = await dir.req('POST', '/admin/posts', {
      body: {
        title: `Smoke IFERD ${Date.now()}`,
        postType: 'research',
        categoryIds: catId ? [catId] : [],
        departmentCode: 'DEPT_EDU_RESEARCH',
        contentHtml: '<p>OK</p><script>alert(1)</script><img src=x onerror=alert(1)>',
        seo: { metaTitle: 'Smoke SEO', metaDescription: 'Desc' },
      },
    });
    postId = r.json?.data?._id;
    slug = r.json?.data?.slug;
    if (postId) created.postIds.push(postId);
  });

  if (postId) {
    await check('post list + autosave + revisions + restore', async () => {
      await dir.req('GET', '/admin/posts?limit=10');
      await dir.req('PATCH', `/admin/posts/${postId}?autosave=true`, { body: { contentHtml: '<p>Auto</p>' } });
      const revs = await dir.req('GET', `/admin/posts/${postId}/revisions`);
      const revId = revs.json?.data?.[0]?._id;
      if (revId) await dir.req('POST', `/admin/posts/${postId}/revisions/${revId}/restore`);
    });

    await check('post advisory + workflow reject/submit/publish', async () => {
      await dir.req('POST', `/admin/posts/${postId}/advisory-notes`, {
        body: { note: 'Cần bổ sung trích dẫn', recommendation: 'revise' },
      });
      await dir.req('POST', `/admin/posts/${postId}/workflow`, { body: { action: 'submit_vp' } });
      await dir.req('POST', `/admin/posts/${postId}/workflow`, {
        body: { action: 'reject', comment: 'Test từ chối' },
      });
      await dir.req('POST', `/admin/posts/${postId}/workflow`, { body: { action: 'submit_vp' } });
      await dir.req('POST', `/admin/posts/${postId}/workflow`, { body: { action: 'publish' } });
    });

    await check('public read + slug 301 redirect', async () => {
      const r = await dir.req('GET', `/public/posts/${slug}`);
      const html = r.json?.data?.contentHtml || '';
      if (/<script|onerror=/i.test(html)) throw new Error('XSS not stripped');

      const newSlug = `${slug}-v2`;
      await dir.req('PATCH', `/admin/posts/${postId}`, { body: { slug: newSlug } });
      const redir = await dir.req('GET', `/public/posts/${slug}`, { expect: [301, 200] });
      if (redir.status === 301 && !redir.json?.redirectTo?.includes(newSlug)) {
        throw new Error('Unexpected 301 target');
      }
    });

    await check('post archive', () =>
      dir.req('POST', `/admin/posts/${postId}/workflow`, { body: { action: 'archive' } })
    );
  }

  // 4. Cross-role RBAC checks (nếu có truyền creds qua env)
  const founding = parseCred(ROLE_CREDS.FOUNDING);
  if (founding) {
    await check('rbac founding read-only (403 on write)', async () => {
      const c = makeClient();
      const l = await c.req('POST', '/auth/login', { body: founding, expect: [200] });
      c.setToken(l.json.accessToken);
      await c.req('POST', '/admin/posts', {
        body: { title: 'Blocked', departmentCode: 'DEPT_EDU_RESEARCH', contentHtml: '<p>x</p>' },
        expect: [403],
      });
    });
  }

  const scientific = parseCred(ROLE_CREDS.SCIENTIFIC);
  if (scientific && postId) {
    await check('rbac scientific can advise', async () => {
      const c = makeClient();
      const l = await c.req('POST', '/auth/login', { body: scientific, expect: [200] });
      c.setToken(l.json.accessToken);
      await c.req('POST', `/admin/posts/${postId}/advisory-notes`, {
        body: { note: 'Thẩm định từ HĐ KH&ĐT', recommendation: 'approve' },
        expect: [201],
      });
    });
  }

  const vpScience = parseCred(ROLE_CREDS.VP_SCIENCE);
  if (vpScience && postId) {
    await check('rbac vp_science blocked on vocational workflow', async () => {
      const c = makeClient();
      const l = await c.req('POST', '/auth/login', { body: vpScience, expect: [200] });
      c.setToken(l.json.accessToken);
      const vocPost = await dir.req('POST', '/admin/posts', {
        body: { title: 'Vocational test', departmentCode: 'CENTER_VOCATIONAL', contentHtml: '<p>x</p>' },
      });
      const vocId = vocPost.json?.data?._id;
      if (vocId) created.postIds.push(vocId);
      await dir.req('POST', `/admin/posts/${vocId}/workflow`, { body: { action: 'submit_vp' } });
      await c.req('POST', `/admin/posts/${vocId}/workflow`, { body: { action: 'approve_vp' }, expect: [400, 403] });
    });
  }

  await check('audit logs', () => dir.req('GET', '/admin/audit-logs?limit=20'));

  // 5. Dọn category test (nếu có)
  for (const id of created.categoryIds) {
    await dir.req('DELETE', `/admin/categories/${id}`, { expect: [200, 400, 404] }).catch(() => {});
  }

  console.table(report);
  if (report.some((x) => !x.ok)) process.exit(1);
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});