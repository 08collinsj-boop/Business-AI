import test from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

for (const environment of ['preview', 'production']) for (const appTarget of ['', 'https://colzo-app-synthetic.vercel.app/']) test('separate public-site ' + environment + ' builds its static Colzo website without esbuild: ' + (appTarget ? 'configured app' : 'no app target'), () => {
  const dir = mkdtempSync(join(tmpdir(), 'colzo-site-build-'));
  try {
    mkdirSync(join(dir, 'scripts'), { recursive: true });
    cpSync('scripts/build-colzo-react.mjs', join(dir, 'scripts/build-colzo-react.mjs'));
    cpSync('site', join(dir, 'site'), { recursive: true });
    cpSync('legal', join(dir, 'legal'), { recursive: true });
    if (existsSync('site/media/workshop-pexels.jpg')) cpSync('site/media', join(dir, 'site/media'), { recursive: true });
    for (const file of ['colzo-public-site.css', 'colzo-public-site.js', 'colzo-surfaces.css', 'colzo-customer-stitch.css', 'icons/colzo-mark.svg']) {
      mkdirSync(join(dir, 'assets', file.includes('/') ? 'icons' : ''), { recursive: true });
      cpSync('assets/' + file, join(dir, 'assets', file));
    }
    const res = spawnSync(process.execPath, ['scripts/build-colzo-react.mjs'], {
      cwd: dir, encoding: 'utf8',
      env: { ...process.env, VERCEL_ENV: environment, VERCEL_PROJECT_ID: '',
        VERCEL_URL: 'business-ai-site-qa-buisness-ai1.vercel.app', COLZO_APP_PREVIEW_URL: appTarget },
    });
    assert.equal(res.status, 0, res.stderr);
    for (const file of ['index.html', 'marketing.html', 'site/site.css', 'site/site.js',
      'assets/colzo-public-site.css', 'assets/colzo-public-site.js', 'assets/colzo-surfaces.css', 'assets/colzo-customer-stitch.css',
      'assets/icons/colzo-mark.svg', 'site/media/workshop-pexels.jpg', 'pilot/index.html', 'contact/index.html', 'pricing/index.html', 'legal/privacy.html']) {
      assert.ok(existsSync(join(dir, 'site', 'public', file)), file);
    }
    assert.equal(existsSync(join(dir, 'public')), false, 'output must be under site root');
    const html=readFileSync(join(dir, 'site/public/index.html'), 'utf8');
    const sourceHtml = readFileSync('site/index.html', 'utf8');
    if(appTarget && environment === 'preview') {
      assert.ok(html.includes('<meta name="colzo-app-preview-url" content="'+appTarget+'">'));
      for(const page of ['index.html','marketing.html','site/index.html']) assert.equal(readFileSync(join(dir,'site/public',page),'utf8'),html);
    } else if (environment === 'preview') {
      const removeRobots = (page) => page.replace(/<meta\b[^>]*name=["']robots["'][^>]*>/gi, '');
      const withoutAppLinks = page => page.replace(/\s(?:href="https:\/\/app\.getbusiness-ai\.com[^"]*"|aria-disabled="true")/g, '');
      assert.equal(withoutAppLinks(removeRobots(html)), withoutAppLinks(removeRobots(sourceHtml)));
    } else {
      assert.equal(html, sourceHtml);
      for (const [page, route] of [['index.html', '/'], ['contact/index.html', '/contact/'], ['pilot/index.html', '/pilot/'], ['pricing/index.html', '/pricing/']]) {
        const content = readFileSync(join(dir, 'site/public', page), 'utf8');
        assert.ok(content.includes('<link rel="canonical" href="https://getbusiness-ai.com' + route + '">'));
        assert.doesNotMatch(content, /<meta[^>]+noindex/i);
      }
    }
    if (environment === 'preview') {
      assert.match(html, /<meta name="robots" content="noindex, nofollow">/);
      for (const page of ['index.html', 'marketing.html', 'site/index.html', 'contact/index.html', 'pilot/index.html']) {
        const content = readFileSync(join(dir, 'site/public', page), 'utf8');
        assert.doesNotMatch(content, /href="https:\/\/app\.getbusiness-ai\.com\//);
        if (appTarget) assert.match(content, /href="https:\/\/colzo-app-synthetic\.vercel\.app\//);
        else if (page === 'index.html') assert.match(content, /data-colzo-app-path="\/customer\/account" aria-disabled="true"/);
      }
      assert.equal(readFileSync(join(dir, 'site/public/robots.txt'), 'utf8'), 'User-agent: *\nDisallow: /\n');
      for (const page of ['ai-receptionist/index.html', 'resources/ai-lead-capture-trades/index.html', 'pilot/index.html', 'pricing/index.html']) {
        const content = readFileSync(join(dir, 'site/public', page), 'utf8');
        assert.match(content, /<meta name="robots" content="noindex, nofollow">/);
        assert.doesNotMatch(content, /content="index,follow/);
      }
    } else {
      assert.equal(readFileSync(join(dir, 'site/public/robots.txt'), 'utf8'), readFileSync('site/robots.txt', 'utf8'));
      assert.equal(readFileSync(join(dir, 'site/public/ai-receptionist/index.html'), 'utf8'), readFileSync('site/ai-receptionist/index.html', 'utf8'));
    }
    for (const forbidden of ['api', 'lib', 'node_modules', 'src', 'tests', 'assets/colzo-react.js']) {
      assert.equal(existsSync(join(dir, 'site', 'public', forbidden)), false, forbidden);
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('owner-app build must not silently fall back to static site when esbuild is unavailable', () => {
  const dir = mkdtempSync(join(tmpdir(), 'colzo-owner-build-'));
  try {
    mkdirSync(join(dir, 'scripts'), { recursive: true });
    cpSync('scripts/build-colzo-react.mjs', join(dir, 'scripts/build-colzo-react.mjs'));
    const res = spawnSync(process.execPath, ['scripts/build-colzo-react.mjs'], {
      cwd: dir, encoding: 'utf8',
      env: { ...process.env, VERCEL_ENV: 'preview', VERCEL_PROJECT_ID: '',
        VERCEL_URL: 'business-qa-buisness-ai1.vercel.app' },
    });
    assert.notEqual(res.status, 0);
    assert.equal(existsSync(join(dir, 'site/public/index.html')), false);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
