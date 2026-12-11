// Deploys this commit to Coolify, waits for it to finish, then checks the public site.
const { COOLIFY_URL: base, COOLIFY_TOKEN: token, COOLIFY_APP_UUID: uuid, HEALTH_URL: site } = process.env;
if (!base || !token || !uuid || !site) throw new Error('Deployment configuration missing');

async function api(route, body, method = body ? 'POST' : 'GET') {
  const response = await fetch(`${base}/api/v1/${route}`, {
    method,
    headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
    ...(body ? { body: JSON.stringify(body) } : {}),
    signal: AbortSignal.timeout(30000),
  });
  if (!response.ok) throw new Error(`Coolify request failed: ${response.status}`);
  return response.json();
}

async function checkSite() {
  const page = await fetch(site, { headers: { 'cache-control': 'no-cache' }, signal: AbortSignal.timeout(15000) });
  const html = await page.text();
  if (!page.ok) throw new Error(`Site returned ${page.status}`);
  const scripts = [...html.matchAll(/src="(\/assets\/[^"]+\.js)"/g)].map((m) => m[1]);
  if (!scripts.length) throw new Error('Site HTML has no app bundle');
  for (const path of scripts) {
    const asset = await fetch(new URL(path, site), { signal: AbortSignal.timeout(15000) });
    if (!asset.ok) throw new Error(`Bundle ${path} returned ${asset.status}`);
  }
}

if (process.env.GITHUB_SHA) await api(`applications/${uuid}`, { git_commit_sha: process.env.GITHUB_SHA }, 'PATCH');
const created = await api('deploy', { uuid });
const deployment = created.deployments?.[0]?.deployment_uuid;
if (!deployment) throw new Error('No deployment ID');

for (let i = 0; i < 90; i++) {
  const state = await api(`deployments/${deployment}`);
  if (state.status === 'finished') {
    await checkSite();
    console.log('Coolify deployment and public site check passed');
    process.exit(0);
  }
  if (['failed', 'cancelled'].includes(state.status)) throw new Error('Coolify deployment failed');
  await new Promise((resolve) => setTimeout(resolve, 5000));
}
throw new Error('Deployment timed out');
