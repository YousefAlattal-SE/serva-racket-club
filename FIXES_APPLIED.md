# SERVA Matchmaking Fixes

This package contains the matchmaking fixes applied to the existing SERVA Racket Club project.

## Changes made

- Fixed the PostgreSQL enum query error by replacing hard-coded enum literals in JPQL queries with typed parameters for `MatchStatus`, `MatchReservationStatus`, and `WaitlistStatus`. This includes the overlap check used when a member books a normal court slot.
- Fixed the blank public `/matchmaking` page by registering it under the existing outlet-based `Layout` route correctly.
- Removed the Admin Dashboard shortcut from the public site navigation, including the header shown on the booking page. The protected `/admin` routes remain available to authorized administrators.
- Added Arabic UI text and RTL layout to the admin matchmaking list, filters, create/edit form, match details, participants and waiting-list tabs, reservation/payment statuses, and related labels.
- Fixed new-match visibility: newly created matches are published by default, with a visible status selector allowing the admin to intentionally save a draft. Publishing checks for overlapping normal bookings and other published matches before saving.
- Existing matches already saved with `draft` status are intentionally still hidden from members; open Admin → Matchmaking and use the Publish action for each draft you want to make visible.
- Updated matchmaking service tests to expect immediate publication by default and cover explicit draft creation and court-conflict rejection.
- No database reset or destructive migration was added. Existing migration history and Git metadata are preserved in the ZIP; no commit or push was created.

## Verification status

- Targeted ESLint check for `frontend/src/admin/AdminMatchmakingPage.jsx` — passed.
- Vite production build — not verified in this Linux environment because the available Rolldown installation was missing the Linux native binding. Run `npm ci` and `npm run build` on the Windows development machine.
- Backend Gradle compile/tests — not verified in this environment because the Gradle wrapper needed to download Gradle 9.7.1 from `services.gradle.org`, and the download was blocked by unavailable network/DNS. On Windows, run `cd backend`, then `./gradlew.bat test` and `./gradlew.bat compileKotlin`.
