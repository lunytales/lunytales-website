# Contributing and releasing

GitHub `main` is the current source for the website and its documentation. LUNY-008 closes active development. Subsequent changes should have an agreed maintenance scope.

## Prepare a change

1. Follow the [fresh-clone setup](README.md#puesta-en-marcha-desde-un-clon-nuevo).
2. Sync `main` and start a branch.

   ```bash
   git switch main
   git pull --ff-only origin main
   git switch -c fix/short-description
   ```

   Use `feature/`, `fix/`, `chore/`, or `docs/` as appropriate. Keep commits focused and write commit messages in English.
3. Run type checking, a build, and the relevant browser tests. Verify both languages for shared layout, copy, SEO, or motion changes. For motion changes, review desktop, tablet, mobile, reduced motion, keyboard, and anchoring. Update both [English](docs/PROJECT_HANDBOOK.md) and [Spanish](docs/PROJECT_HANDBOOK.es.md) handbooks when a durable behavior changes.
4. Push the branch and open a pull request into `main`. Include the scope, validation evidence, and any rollback considerations. Integrate through the PR.

## Verify and release

1. Wait for `CI Checks` and `Cloudflare Pages` on the PR head. Use the branch alias reported by Pages for ongoing review. Use the immutable deployment URL from the check to match the exact candidate. Verify that the preview blocks indexing.
2. Merge an approved change after the relevant checks pass. Cloudflare Pages deploys `main` automatically.
3. On the merge SHA, verify the Pages deployment and the workflow on `main`. Check both public homepages and requested assets. Verify canonical URLs and robots directives and run the production smoke suite with analytics mocked.

   ```bash
   SMOKE_BASE_URL=https://lunytales.com SMOKE_STAGING=0 npm run test:smoke
   ```

4. Sync local `main` using `git pull --ff-only origin main` and record the PR and deployed SHA.

If a regression is found before merge, hold integration. After merge, revert the integrated change on a branch and use a PR through the existing pipeline. For a squash merge, revert the squash commit. For a merge commit, use its first parent as the mainline. Verify the resulting deployment and public smoke tests. This preserves the history of `main`.

See the [technical handbook](docs/PROJECT_HANDBOOK.md#infrastructure-and-deployment) for external access, variables, and Pages verification.
