# Colzo — exact pilot handover for authenticated Work/browser acceptance

**Date:** 12 November 2026 (UK); this is a live status handover, not release approval.
**Goal:** secure, demonstrable desktop-first Colzo pilot. Mobile = **Business on the Go**.
**Existing repo:** `08collinsj-boop/Business-AI`.
**Current connected workspace:** draft PR [#77](https://github.com/08collinsj-boop/Business-AI/pull/77) on `feature/colzo-connected-workspace-20261112`, stacked on draft desktop PR [#76](https://github.com/08collinsj-boop/Business-AI/pull/76) (`feature/colzo-ai-desktop-command-centre-20261111`).
**Approved development database reference:** `mvwseobgkexzpmmkgcxe`; no Production changes.
**Current external pilot:** **NO-GO** until real authentication, ClickUp, security and operational acceptance all pass.

## 29 November 2026 — Development security and operational acceptance

**External pilot NO-GO.** This update covers Business-AI-Dev and the protected Development Preview previously verified READY at `a5dc0e40d01fbf0c269e4006a5ac4935bcbc3653`. The earlier owner-MFA and fictional native workflow result is preserved. The checks below were read-only. No fresh authenticated workspace test or full regression run is claimed.

| Area | Result | Evidence |
| --- | --- | --- |
| Two tenants and cross-tenant read/write denial | Blocked | All three existing QA aliases have verified TOTP. QA1 has one owner membership outside the fictional Allium case tenant and no active workspace grant. QA2 and QA3 have no memberships. No two usable authenticated QA workspaces were established. Prior Data API fixtures do not establish acceptance for these browser identities. |
| Leaked-password protection | Investigated | The live Auth setting `password_hibp_enabled` is false. The organisation is on the Free tier. Supabase documents this control as Pro and above. No upgrade or configuration change. |
| RLS without a policy | Investigated | The advisory groups six tables. RLS is enabled, policy count is zero and neither `anon` nor `authenticated` has direct table SELECT, INSERT, UPDATE or DELETE privileges on `colzo_pilot_private.audit`, `colzo_pilot_private.invitations`, `public.colzo_pilot_access`, `public.customer_complaints`, `public.pilot_free_access_config` or `public.platform_incident_controls`. These observations cover direct table access, not all server-mediated paths. No policies were added. |
| Operator SET ROLE | Recovery-gated | The existing grant from `supabase_admin` to `postgres` has ADMIN=true, INHERIT=false, SET=false. PostgreSQL reports no effective SET path. The operator role cannot log in, bypass RLS, or create roles or databases. The private invite acceptance function is executable by the operator, with execution denied to the two browser roles. The previously approved SET-only change remains conditional on independently verified recovery. |
| Sessions | Configuration verified, live test open | Access JWT lifetime is 3,600 seconds. Hosted time-box and inactivity settings are both zero. Single-session enforcement is off. A live test needs a genuine QA session and separate verification of elapsed JWT expiry, refresh behaviour and independently initiated revocation. A refreshed session and an expired access JWT are different results. |
| Independent recovery | Blocked | The managed backup list is empty. The live source catalog reports 61 migration entries, 53 RLS-enabled public tables, Auth session and refresh catalogs, Vault catalog presence, two private Storage buckets and 12 Storage object metadata rows. No eligible archive or successful independent restore receipt was located in the available sources. No source database export or separate restore of data, Auth and genuine MFA, Storage bytes or Vault decryption was executed. |


### Follow-up — live Auth session binding and Preview deployment prerequisite

- Authorised QA identity inventory still provides no two usable workspaces. QA1 has an owner membership with no active access grant and no Auth session rows. QA2 and QA3 each have a verified TOTP factor and one AAL2 Auth session row but no workspace memberships. No grants or memberships were changed. Live tenant reads and writes remain untested.
- Read-only live database check of `colzo_preview_session_active`: **2 owner/session pairs accepted, 4 mismatched identity/session pairs rejected and 3 missing session pairs rejected**. The function is stable and uses session ownership and its optional deadline. The service role has EXECUTE, while anonymous and authenticated browser roles do not. The query returned alias labels and booleans only.
- QA2 and QA3's AAL2 session rows were created more than one hour before inspection, had no fixed row deadline and each had an unrevoked refresh record. These metadata observations do not measure JWT expiry, show which token is in a browser, or independently revoke a session. A legitimate QA sign-in is required to compare an expiring access JWT and refresh behavior and to test revocation from a separate authorised session.
- The protected auth diagnostics Preview was READY at `a5dc0e40d01fbf0c269e4006a5ac4935bcbc3653`. Its current branch configuration had tenancy authentication and scoped pilot access enabled, but no strict session flag was returned. Added and read back `COLZO_PREVIEW_STRICT_SESSION_REPLAY=true` for **Preview only** on `fix/colzo-auth-startup-diagnostics-20261128`. Vercel project SSO protection was verified enabled. This environment variable applies to a subsequent build. No redeployment was started, so the running Preview is not evidence of enforcement. A fresh protected Preview within the no-spend limit and a genuine QA sign-in are still required for the end-to-end revocation test.
- The current Development managed-backup list is empty and PITR is disabled. A trusted, isolated no-cost restore target and securely available Development backup material remain necessary. The existing recovery condition still applies to the operator change. No SQL mutation, Auth session deletion, credential exposure, Production change, external pilot activation or Allium outreach.


### Refreshed Preview and recovery alternatives — 29 November

- Vercel lists `business-lo7us8g8k-buisness-ai1.vercel.app` as READY at source `a5dc0e40d01fbf0c269e4006a5ac4935bcbc3653`. The branch-only strict session flag was created at timestamp 1795917074380, before the new deployment's creation timestamp 1795917776464. This establishes build/configuration ordering. Runtime enforcement remains subject to an authenticated revocation test.
- The interactive browser reached Colzo's email/password sign-in on the new protected Preview. There were no reusable browser tabs or signed-in session available in this task. Secure user credential entry and genuine MFA are essential for the live session tests. Credentials and tokens must remain outside the evidence record.
- Recovery route investigated without the Chromebook: a separate Supabase Free project with logical roles/schema/data restoration, Auth configuration and genuine MFA verification, explicit Storage file-byte transfer, and secure Vault root-key transfer. The connected project inventory shows one ACTIVE_HEALTHY Development project and two inactive projects. A free slot is a candidate subject to account-wide eligibility and target cost confirmation. Existing inactive projects are not authorised disposable restore targets.
- Supabase's managed Restore to New Project feature requires a paid plan and creates additional monthly expense. It is outside the £0 limit. A logical restore into a fresh Free project is a possible alternative, but it requires secure database export credentials, private transfer execution and root-key migration. It cannot be completed by metadata reads alone. The current executor has no Docker, PostgreSQL clients or Supabase CLI available. No new target, restore, credential reset or key overwrite was performed.
- Current managed Development backup list remains empty. No independent recovery evidence was produced, so the operator SET correction and two-tenant workspace acceptance remain recovery-gated. Existing CI, schema reconciliation and data-exit evidence are preserved.

Recovery references checked on 29 November: [Free project allowance](https://supabase.com/docs/guides/platform/billing-on-supabase), [logical backup and restore including Vault key transfer](https://supabase.com/docs/guides/platform/migrating-within-supabase/backup-restore), [self-hosted recovery prerequisites](https://supabase.com/docs/guides/self-hosting/restore-from-platform), [paid clone constraints](https://supabase.com/docs/guides/platform/clone-project).


### Live owner MFA and independent session revocation — 29 November

- Secure browser credential entry completed sign-in to `business-lo7us8g8k-buisness-ai1.vercel.app`. A separate secure authenticator request completed genuine MFA. The actual owner workspace opened and Account security displayed **MFA verified**. Fictional M-104 was visible. No password, MFA code, access token or refresh token was read into the evidence record.
- Independently identified exactly one newly created AAL2 session for the owner of the fictional Allium workspace. Executed a narrowly scoped Development transaction to revoke that session by deleting its session row. The transaction asserted a unique authorised target and an active precondition, then checked the session-active RPC became false and the session's refresh records were removed through the existing cascade. A separate query confirmed zero remaining rows for that session. No user, MFA factor, membership, tenant grant or business record was changed.
- After revocation, the browser retained its rendered enquiry list during navigation and the immediate Refresh observation. A subsequent full reload returned to the Colzo sign-in screen. A read-only DOM check then showed **zero owner-workspace child nodes**, no visible M-104 text and a visible login form. This verifies sign-in is required on reload after independent revocation. Immediate clearing timing and raw replay of a retained unexpired bearer were not established.
- Natural JWT expiry remains open. The now-revoked session was deliberately terminated before its one-hour access lifetime, so this cannot count as a natural expiry observation. A new legitimate QA session plus private token-safe instrumentation is needed to distinguish elapsed JWT expiry, successful refresh and failed refresh.
- Vercel runtime log retrieval for this deployment returned no records for the inspected window. It supplies no HTTP status or replay-denial proof. Preserve the completed limited live database session-binding checks and the earlier synthetic tests.
- The browser is currently at sign-in. Two-tenant tests and operator SET remain recovery-gated. Recovery requires a trusted compatible restore destination, private database export execution/credentials and secure Storage/root-key transfer. The hosted Free-project route remains a candidate. No complete recovery receipt exists.

### Resume order

1. Use a private, authorised, no-cost isolated Supabase restore target and Development recovery materials via the [restorable backup gate](COLZO_DEVELOPMENT_RESTORABLE_BACKUP_GATE_2026-11-12.md). Verify database records, real sign-in with restored MFA, Storage object byte checksums and a Vault decryption check. Record redacted results and keep archives and keys outside the repository.
2. Revalidate the Development operator ACL and apply only the approved SET option after recovery passes. Verify INHERIT remains false and the audited QA3 Member invitation results in exactly the approved membership. Use the existing access-control path to establish a separately authorised fictional second workspace.
3. Sign into both fictional workspaces with genuine MFA. Prove each QA identity can use its own scoped fixtures, then verify cross-tenant reads and edits are denied in both directions and each fixture is unchanged from its authorised workspace. For sessions, observe expiry under the configured clock and verify independent revocation with separate QA sessions. Document access-token behaviour and refresh-token behaviour separately.

References: [Supabase password security](https://supabase.com/docs/guides/auth/password-security), [Supabase sessions](https://supabase.com/docs/guides/auth/sessions), [Supabase backups](https://supabase.com/docs/guides/platform/backups), [PostgreSQL 17 role grants](https://www.postgresql.org/docs/17/sql-grant.html).

---

## 1. Work completed without Work

- Reused the actual native Colzo desktop shell rather than creating a separate demo.
- Native ClickUp workspace supports first-page and later-page task display, workspace selection, grounded task priorities, inspector and owner/admin-confirmed changes. Desktop Home can explicitly refresh authorised ClickUp task counts and titles; labels say they represent the current page, not the entire workspace. The existing mobile five primary tabs remain intact; ClickUp is in More and command search.
- Server-only OAuth with one-time state, encrypted tenant-bound credentials, limited provider routes, role checks, migration proposal and data minimisation.
- Follow-up repairs: task creation works with available authorised ClickUp Lists **even when empty**, via bounded Spaces/Folder discovery; task updates compare both last-seen title and status; member controls are visually read-only and server-writes are owner/admin-only; form input survives provider-save failure.
- Full independent GitHub Actions verification of the OAuth callback and earlier independent fixes at commit `93cef07a82ef140e994d8b7c6afc4e8830dd007d`: [run 43210486775](https://github.com/08collinsj-boop/Business-AI/actions/runs/43210486775), **1,779/1,779 Node tests passed**, zero failures; isolated booking-overlap and signup/replay SQL checks passed. The desktop Home briefing was added afterward; re-run final CI on the new head before releasing.
- Protected Vercel Development Preview builds automatically on the feature branch, but Vercel `READY` proves package/build readiness only; do not infer user authentication, real ClickUp connection or visual acceptance.
- ClickUp integration remains off by default. No actual OAuth session, provider credentials, SQL migration, email/customer message, production code or pilot activation was performed.

## 2. Blocking approvals or external actions (cannot be inferred)

**A. ClickUp OAuth app.** An authorised ClickUp Workspace owner/admin must create/register the Colzo OAuth application; record its client ID and secret in a secret store (never a PR/issue/chat response), with exact protected Preview `https://<host>/api/clickup-callback` redirect URL. Use a fictional workspace and tasks to test. Confirm it grants only intended workspace access.

**B. Development SQL.** Request approval for the **exact** file `supabase/migrations/20261112013500_add_clickup_connections.sql`, only on Development project `mvwseobgkexzpmmkgcxe`, after backup/rollback preflight. It is not installed. It creates `colzo_clickup_oauth_states` and `colzo_clickup_connections`, with RLS and service-role-only privileges. Verify PostgREST service-role visibility and browser-role denial after the approved change. No production SQL.

**C. Protected Preview environment.** Scope `CLICKUP_INTEGRATION_ENABLED=true`, `CLICKUP_CLIENT_ID`, `CLICKUP_CLIENT_SECRET`, `CLICKUP_REDIRECT_URI`, `CLICKUP_TOKEN_ENCRYPTION_KEY` (32 bytes hex) to **PR #77's exact Preview branch only**. It also needs authenticated, correctly scoped Development Supabase server access; **PR #76's privileged key authorisation applies to PR #76 only and must NOT be silently copied or expanded**. Request separate explicit consent before any privileged PR #77 configuration. Keep Vercel deployment protection on; no secrets in browser/server logs. Keep feature off until all prerequisites are complete.

**D. Eligible Colzo QA account.** PR #76's most recent Preview reached the explicit expired-grant state: existing 14-day grants expired; no grant was renewed. Obtain a separate permitted fictional QA business/workspace with legitimate unexpired access and genuine MFA. An unapproved pilot activation, extended expiry, bypass, Production credential or real-customer data is forbidden.

**E. Operator and legal sign-off.** Confirm monitored support address and responsible operator, DPA/privacy disclosures covering new ClickUp connector, consent, deletion/data return and retention, incident response, and withdrawal/disconnect handling. The AI/phone features must reflect real capabilities and usage limits.

## 3. Concrete authenticated acceptance plan

### Real ClickUp integration

1. Log into **the actual native Colzo Preview** with a valid permitted QA workspace; complete MFA. Preserve SSO protection.
2. Open desktop home and More > Connections > ClickUp. Verify `Connect ClickUp` only for owner/admin when enabled; members can view but not mutate.
3. Click Connect. Capture only browser-safe evidence. Verify the registered OAuth redirect is accepted; state is single-use. Ensure failure, cancel and replay states fail closed.
4. Authorise a fictional ClickUp workspace and verify the selected name/authorised choices in Colzo. Check encrypted DB record only through approved backend metadata; never display token.
5. With a fictional ClickUp List containing **no tasks**, create one Colzo task, approve it, then verify in ClickUp. Repeat from a folder List; no link-only simulation counts as a pass.
6. Select a task, update its title/status after approval, confirm in ClickUp and refresh. Verify stale title/status -> 409, no overwrite; read-only member mutation -> 403 and no provider write.
7. Check multi-page task view, switching between authorised workspaces, duplicate/ambiguous provider failures, reconnect/revocation, 429/rate limit and disconnect.
8. Verify reconnect after disconnect. Colzo-side credential deletion alone is not provider token revocation; verify revocation separately in ClickUp.
9. Prove business A cannot read/change business B's ClickUp credentials, workspace, tasks or actions, including URL/query/body tampering, revoked membership and expired token.
10. Do not treat source tests or Vercel READY as live acceptance.

### Native desktop / mobile / existing Colzo

1. Compare actual authenticated desktop at 1440×900, 1366×768, 1280×800 and 1024×768 against approved [Stitch reference](https://stitch.google.com/preview/9676429605761932306?node-id=66aada51c5544c4583cea9eb7aeddd41); correct sidebar hierarchy, spacing, shadows, text wrapping, keyboard focus and native route transitions.
2. Verify mobile 375×812, 390×844 and 430×932, with existing 5-tab navigation preserved. Test scroll, touch, keyboard, safe areas, overlays, forms and quick business actions.
3. Retest: genuine sign-in and MFA, recovery successful reset, enquiry/customer edits, knowledge approvals, booking create/confirm/conflict/cancel, marketing saved drafts and reload, billing entitlements in TEST only, permissions, session replay/revocation and fail-closed behaviour.
4. Observe/confirm natural expiry, signup consent and 336-hour grant enforcement without bypass, only after exact schema/activation approval. Public self-service signup remains disabled unless approved and genuinely verified.
5. Capture before/after screenshot proof, relevant network codes, Git commit SHA and Vercel deployment IDs. Never expose privileged tokens/keys or actual customer records.
6. Run full `npm run verify` including isolated native SQL checks and fresh build at the final candidate. Pilot **GO** only after real controls, support/legal, data isolation, mobile and desktop acceptance all satisfy documented criteria.

## 4. Important unresolved product limits (not blockers to an honest ClickUp pilot unless customer needs them)

- ClickUp List discovery is bounded (four Spaces, twelve Folders, one hundred Lists) to control rate limiting; multi-page tasks currently cap at 21 pages. Large customer workspaces may require a dedicated hierarchical browser.
- Task create ambiguity on network timeouts may still need server idempotency/confirmation; do not automatically retry and risk duplicate task creation.
- The ClickUp briefing is **rules-based**. A genuine multi-app generative Colzo AI agent, Gmail/calendar connections, cross-application actions, voice AI and full ClickUp parity are not part of this delivered slice. Build those as separate tested, approval-gated milestones without delaying the reliable core pilot.
- Existing deployment and branch protections, approvals and QA credentials cannot be inferred from old evidence. Verify fresh.

## 5. Release boundary and cleanup

- Leave PR #77 **draft/unmerged**. Leave PR #76 **draft/unmerged**. Do not modify Production, live customer records, billing, domain aliases, paid publishing, pilot activation or other branches without explicit approval.
- During visual acceptance PR #76 holds additional **branch-only** privileged Preview configuration; once acceptance is genuinely complete, remove that temporary configuration and retire affected privileged QA deployments as previously authorised.
- Keep the product honest: the interface must not show demo metrics as real business data or mark live ClickUp OAuth as complete until actually connected and verified.

## 6. Operator handoff instruction

Continue from PR #77's current head and this document. Do not create another speculative prototype. First establish the exact current Git SHA, CI and protected Development deployment; then complete permitted real-browser acceptance. If credentials, SQL, MFA or operator sign-off require explicit input, record one precise approval request and continue other independent work. Supply an evidence-backed GO/NO-GO assessment, not a deadline-based pass.

\n## 7. Final independent hardening after the first desktop briefing pass\n\n- The Home card now correctly distinguishes **not yet checked** from **not connected**; user-initiated refresh is required before requesting provider data.\n- List refresh bypasses a previously cached empty result; scanning precisely the allowed twelve Folders no longer falsely announces truncation.\n- Rendered native-Home JSdom regression checks cover verified task counts, safe escaping, failures and session logout; use GitHub Actions to execute them because the remote workbench cannot currently install JSdom reliably. These fixture tests are distinct from real authenticated browser acceptance.\n
## 8. Reconnection and duplicate-create safeguards

- On denied or unavailable ClickUp task retrieval, the native screen clears its cached task snapshot, does not show misleading zero counts, and provides an owner/admin reconnect action when authorised.
- On unconfirmed create responses, the interface preserves the entered form values and warns owners to inspect ClickUp before trying again, reducing accidental duplicate creation. This is a UX mitigation, **not true provider-side idempotency**.
- A prior rendered-JSdom test initially failed because its simulated second login did not call dashboardLoaded(); the fixture now repeats the normal business-record loading sequence. Final full CI still must pass on the latest commit.

## 9. Final native unsaved-form guard

- The native ClickUp task page now uses the existing leave-with-unsaved-changes dialog for list paging, task selection, switching to task creation, refreshing, workspace switching, reconnect and disconnect.
- When provider access is revoked/unavailable, an owner/admin can still choose either reconnect or Colzo-side credential disconnect without exposing prior task data.
- Automated source-contract tests cover these routes. Genuine touch, keyboard and screen-reader testing remains in the authenticated Work acceptance phase.

## 29 November 2026 — configuration correction and recovery preflight

- Draft PR #85 preserves eight root and seven site deployment restrictions, including the role-provisioning branch that was lost by ordinary JSON parsing. Node 24.22.3 with an engine-strict install passed 1,999 tests and verified 475 JavaScript files. Both linked Vercel projects use Node 24.x and require SSO on their Preview URLs. Their project-level ignore commands cover two different branch names. The scoped application flags are therefore still necessary.
- The exact protected Development Preview at a5dc0e40d remains READY and shows the standard Colzo sign-in form. Prior evidence of genuine owner MFA, independent revocation and reload denial stands. Natural expiry, refresh lifecycle, immediate clearing, raw revoked-token rejection, two granted tenant workspaces and the full Owner/Admin/Member matrix remain open. No privileged change was made.
- A private 0700 PostgreSQL 17.6 directory ran a standalone read-only SQL preflight with no listener. This environment denied the Unix-domain socket needed for the full service stack. No Development data, Auth factors, Storage bytes or encryption keys were transferred. A separate complete restore and successful use of recovered Auth/MFA, Storage and encryption keys remain prerequisites for the authorised operator grant.
- Draft website PR #84 records the 16 HTML files and the separate build/test changes. The hosted original omitted pricing and returned 404. The corrected exact hosted candidate served the pricing route, sandbox tiers, contact and pilot pages and the legal centre. Website baseline failures, final public SEO and device acceptance still block release.

External pilot remains NO-GO. No Production, billing, provider or Allium outreach action.
