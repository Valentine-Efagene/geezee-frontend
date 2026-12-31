<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## Where to run tests

- **Run tests on this computer by default.** `npm run uat` uses the `geezee-test` stack in Docker Desktop's Kubernetes: see `e2e/uat/README.md`.
- It checks memory before it starts. If memory is short it starts nothing, exits with code 3 and says so. Then **ask the
  user**: the spot runner, or this computer anyway (`TEST_LOCAL=1`)?
- You can also offer the spot runner before a long run, such as every journey, when other work needs the memory.
- **The spot runner is a paid AWS server. Never start it without the user's approval for that run.** Say what would run. After a
  yes, use `../api/infra/test-runner/runner.sh start --yes ...`: see the README beside it.
- Run `npm run test:down` in `../api` when you no longer need the stack. It holds memory while it is up.
