import assert from 'node:assert/strict';

const args = process.argv.slice(2);
const urlFlagIdx = args.indexOf('--url');
const baseUrl = (urlFlagIdx !== -1 && args[urlFlagIdx + 1] ? args[urlFlagIdx + 1] : 'http://127.0.0.1:8080').replace(/\/+$/, '');
const skipHealthz = args.includes('--skip-healthz');

const routes = [
  ...(skipHealthz ? [] : [{ path: '/healthz', expectText: '"status":"ok"' }]),
  { path: '/', expectText: 'BatchCert' },
  { path: '/how-to-use/', expectText: 'How to Use BatchCert' },
  { path: '/excel-to-certificate/', expectText: 'Excel' },
  { path: '/csv-certificate-generator/', expectText: 'CSV' },
  { path: '/event-certificate-generator/', expectText: 'Events' },
  { path: '/about/', expectText: 'About BatchCert' },
  { path: '/privacy/', expectText: 'Privacy Policy' },
  { path: '/terms/', expectText: 'Terms of Service' },
  { path: '/contact/', expectText: 'Contact BatchCert' },
  { path: '/ads.txt', expectText: 'google.com' },
  { path: '/sitemap.xml', expectText: '<urlset' },
  { path: '/llms.txt', expectText: '# BatchCert' }
];

let failed = 0;

for (const route of routes) {
  const target = `${baseUrl}${route.path}`;
  try {
    const res = await fetch(target);
    const body = await res.text();
    assert.equal(res.status, 200, `Expected 200, got ${res.status}`);
    assert.ok(body.includes(route.expectText), `Body missing expected marker "${route.expectText}"`);
    console.log(`PASS ${res.status} ${route.path}`);
  } catch (err) {
    failed += 1;
    console.error(`FAIL ${route.path}: ${err.message}`);
  }
}

if (failed > 0) {
  console.error(`\nSmoke test failed: ${failed} of ${routes.length} routes failed.`);
  process.exit(1);
}

console.log(`\nSmoke test passed: ${routes.length}/${routes.length} routes healthy at ${baseUrl}`);
