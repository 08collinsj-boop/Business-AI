import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const appOnlyBranch = 'pilot-ready-20260923';
const sharedBranches = [
  'feature/colzo-dev-qa-role-provisioning-20261119',
  'feature/colzo-scoped-pilot-access-20261023',
  'integration/colzo-pilot-readiness-20261025',
  'fix/colzo-pilot-continuation-20261025',
  'fix/colzo-pilot-release-gates-20261026',
  'feature/colzo-preview-self-serve-pilot-20261102',
  'fix/colzo-auth-startup-diagnostics-20261128',
];

for (const [path, branches] of [
  ['vercel.json', [...sharedBranches, appOnlyBranch]],
  ['site/vercel.json', sharedBranches],
]) {
  test(`${path} declares each restricted deployment branch under one git key`, () => {
    const source = readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
    const gitKeys = source.match(/"git"\s*:/g) ?? [];
    assert.equal(gitKeys.length, 1, 'duplicate git keys can silently discard branch restrictions');

    const { deploymentEnabled } = JSON.parse(source).git;
    for (const branch of branches) {
      assert.equal(deploymentEnabled[branch], false, `deployment must be disabled for ${branch}`);
    }
  });
}
