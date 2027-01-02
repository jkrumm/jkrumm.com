# jkrumm.com — task entry points.
#
# Thin wrappers over what the repo already has (package.json scripts, the deploy
# workflow). No new behaviour lives here — see AGENTS.md § Validate · § Deploy ·
# § Verify & Monitor.

.DEFAULT_GOAL := help

.PHONY: help check deploy verify version logs

help: ## List available targets
	@grep -hE '^[a-zA-Z_-]+:.*## ' $(MAKEFILE_LIST) | sort | \
		awk 'BEGIN {FS = ":.*## "}; {printf "  \033[36m%-8s\033[0m %s\n", $$1, $$2}'

check: ## Frozen install, bun fmt --check, bun lint --type-aware, basalt-ui lint, bun check (infra), bun test, astro check + build, axe on the built pages
	bun install --frozen-lockfile
	bun run format:check
	bun run lint
	bun run lint:basalt
	bun run infra:typecheck
	bun run test
	bun run build
	bun run a11y

deploy: ## Deploy is CI-only; push to master triggers it
	@echo "deployed by CI on push"

verify: ## Probe production — exits 0 when jkrumm.com is live, healthy and not behind the work-in-progress card
	@html=$$(curl -fsS https://jkrumm.com/) || exit 1; \
	if printf '%s' "$$html" | grep -qE 'wip-title|is being rebuilt'; then \
		echo "https://jkrumm.com/ still shows the work-in-progress card" >&2; exit 1; \
	fi

version: ## Print the deployed commit sha (read from the live footer's build-commit link)
	@sha=$$(curl -fsS https://jkrumm.com/ | grep -oE 'github\.com/jkrumm/jkrumm\.com/commit/[0-9a-f]{7,40}' | head -1 | grep -oE '[0-9a-f]+$$'); \
	test -n "$$sha" || { echo "no build commit found on https://jkrumm.com/" >&2; exit 1; }; \
	git rev-parse --verify --quiet "$$sha^{commit}" || echo "$$sha"

logs: ## Static assets run no code, so production has no logs
	@echo "no logs: jkrumm.com is Workers static assets (no request-time code); see the Deploy workflow runs"