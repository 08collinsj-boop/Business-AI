import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import { JSDOM } from 'jsdom';

const source=readFileSync('site/index.html','utf8');
const doc = new JSDOM(source).window.document;

test('approved Studio & Collection workspace illustration and gallery are present',()=>{
 assert.ok(doc.querySelector('#product.studio-hero'));
 assert.ok(doc.querySelector('#product .screen'));
 assert.ok(doc.querySelector('#product .phone-detail'));
 assert.equal(doc.querySelectorAll('#explore .gallery-item').length, 3);
 assert.doesNotMatch(source,/class="review-bar"|class="concept-button"/);
});
test('pilot and support links are real and no paid signup is introduced',()=>{
 for(const path of ['/pilot/','/about/','/contact/','/resources/','/how-to-use/#how-to-use']) assert.ok(source.includes('href="'+path+'"'),path);
 assert.match(source,/does not convert automatically.*paid subscription/);
 assert.match(source,/data-colzo-app-link/);
});
test('fictional examples require no server writes',()=>{
 const choices = [...doc.querySelectorAll('#experience .choices [data-example]')];
 assert.deepEqual(choices.map(button => button.dataset.example), ['0', '1', '2']);
 assert.deepEqual(choices.map(button => button.getAttribute('aria-pressed')), ['true', 'false', 'false']);
 assert.match(doc.querySelector('#experience').textContent, /Fictional data · Simulated actions/);
 const policy = doc.querySelector('meta[http-equiv="Content-Security-Policy"]').content;
 assert.match(policy, /connect-src 'none'/);
 assert.match(policy, /form-action 'none'/);
 assert.equal(doc.querySelectorAll('form').length, 0);
 assert.doesNotMatch(source, /\b(?:fetch|XMLHttpRequest|sendBeacon|WebSocket)\s*\(/);
});
