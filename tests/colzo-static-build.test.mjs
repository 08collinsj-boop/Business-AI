import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
test('static output contains the actual Colzo app, bundle, legal pages and enquiry widget',()=>{
 for(const file of ['index.html','marketing.html','widget.js','manifest.webmanifest','sw.js','assets/colzo-react.js','legal/privacy.html'])assert.ok(existsSync('public/'+file),file);
 assert.match(readFileSync('public/index.html','utf8'),/assets\/colzo-react.js/);
});
test('static output never includes backend, dependencies, tests or credentials',()=>{
 for(const path of ['api','lib','node_modules','tests','.env','.git','src'])assert.equal(existsSync('public/'+path),false,path);
});
test('the browser loads the pinned Supabase SDK from the app build before auth starts',()=>{
 const html=readFileSync('public/index.html','utf8');
 const sdkScript='<script src="/assets/colzo-supabase.js"></script>';
 assert.ok(html.includes(sdkScript) && html.indexOf(sdkScript)<html.indexOf('async function initializeAuthentication()'));
 assert.doesNotMatch(html,/https?:\/\/[^"'\s]*supabase-js/i);
 const manifest=JSON.parse(readFileSync('package.json','utf8'));
 const lock=JSON.parse(readFileSync('package-lock.json','utf8'));
 const version=manifest.dependencies['@supabase/supabase-js'];
 assert.match(version,/^\d+\.\d+\.\d+$/);
 assert.equal(lock.packages['node_modules/@supabase/supabase-js'].version,version);
 assert.match(lock.packages['node_modules/@supabase/supabase-js'].integrity,/^sha512-/);
 const window={};
 Function('window',readFileSync('public/assets/colzo-supabase.js','utf8'))(window);
 assert.equal(typeof window.supabase?.createClient,'function');
});
