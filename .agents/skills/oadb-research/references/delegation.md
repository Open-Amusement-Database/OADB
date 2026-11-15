# Delegated research

Use parallel workers only when authorized and targets are independently researchable. A small correction normally needs one agent.

Before workers edit, assign entity/field scope, relevant references, completion criteria, and exclusive file ownership. Each shared organization, taxonomy, ride model, image, or destination file has one owner. Discoveries outside ownership return as evidence/dependency requests. Workers use the solo evidence/application policy and do not stage, commit, branch, merge, or manage worktrees.

Give each worker a ledger in the run's scratch directory. Return changed files, applied facts and URLs, verified unchanged facts, limitations, and dependencies. Handoffs need paths and concise evidence rather than entire repository records.

One coordinator performs location-service requests sequentially. The Nominatim client's limiter/cache are not cross-process coordination: workers must not independently use the same service/cache. Shared image creation also has one owner to avoid duplicate imports.

After all workers finish, inspect ownership, the complete diff, and evidence for consequential changes; resolve dependencies and run repository-wide validation. Preserve completed edits rather than applying them again. A worker marked done is not proof of factual correctness or scope coverage.
