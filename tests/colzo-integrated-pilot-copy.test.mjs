import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';
const text = path => new JSDOM(readFileSync(path,'utf8')).window.document.body.textContent;
test('integrated website preserves scoped pilot duration, seats and exclusions',()=>{
 const pilot=text('site/pilot/index.html');
 assert.match(pilot,/exactly 14 days from activation/i);
 assert.match(pilot,/two authorised users/i);
 assert.match(pilot,/no payment card/i);
 assert.match(pilot,/no automatic paid subscription or conversion/i);
 assert.match(pilot,/does not answer telephone calls/i);
 assert.match(pilot,/general pilot offer includes free Starter and AI Marketing while testing is active/i);
 assert.match(pilot,/invitations remain closed while those entitlements are being verified/i);
 assert.match(pilot,/separate, proposed housing evaluation uses fictional repairs cases/i);
 assert.doesNotMatch(pilot,/marketing drafts where enabled/i);
});
test('home and contact preserve approval-only pilot terms after website integration',()=>{
 for(const path of ['site/index.html','site/contact/index.html']){
  const body=text(path);
  assert.match(body,/no payment card/i,path);
  assert.match(body,/no automatic paid conversion|do not convert automatically|does not convert automatically/i,path);
  assert.match(body,/approval|approved/i,path);
 }
});
test('public homepage does not mislabel live access as Development or promise deferred replies',()=>{
 const body=text('site/index.html');
 assert.doesNotMatch(body,/private design preview|Development preview|existing development account|enquiries and replies/i);
 assert.match(body,/Track your enquiries and progress/i);
});

test('pricing preserves the proposed monthly amounts and verified staff allowances', () => {
 const doc = new JSDOM(readFileSync('site/pricing/index.html', 'utf8')).window.document;
 const plans = [...doc.querySelectorAll('#plans article')];
 const expected = [
  ['Starter', '£34.99', '2', '250'],
  ['Pro', '£79.99', '5', '1,000'],
  ['Business', '£159.99', '15', '3,000']
 ];
 assert.deepEqual(plans.map(plan => [
  plan.querySelector('h2').textContent,
  plan.textContent.match(/£\d+\.\d{2}/)?.[0],
  ...[...plan.querySelectorAll('dd')].map(value => value.textContent)
 ]), expected);
 assert.match(doc.querySelector('#evaluation').textContent, /AI Marketing.*£19\.99.*month/s);
 assert.match(doc.body.textContent, /Checkout is closed.*tax treatment/s);
 assert.equal(doc.querySelectorAll('form, a[href*="stripe.com"]').length, 0);
});
