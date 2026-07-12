import { sleep } from '@sveltia/utils/misc';
import { get } from 'svelte/store';

import { checkRepositoryAccess, repository } from '$lib/services/backends/git/github/repository';
import { fetchAPI } from '$lib/services/backends/git/shared/api';
import { cmsConfig } from '$lib/services/config';

/**
 * @import { FileChange } from '$lib/types/private';
 * @import { GitHubBackend } from '$lib/types/public';
 */

/**
 * State for the fork-based open authoring (open contribution) workflow. When enabled, changes are
 * committed to a new branch on the signed-in user’s fork of the upstream repository, and a pull
 * request is opened against the upstream branch instead of pushing directly.
 */
export const openAuthoring = {
  enabled: false,
  forkOwner: '',
  forkRepo: '',
};

/**
 * Whether the `open_authoring` option is enabled in the backend configuration.
 * @returns {boolean} Result.
 */
export const isOpenAuthoringConfigured = () =>
  Boolean(/** @type {GitHubBackend | undefined} */ (get(cmsConfig)?.backend)?.open_authoring);

/**
 * Check if the signed-in user has push (write) access to the upstream repository.
 * @returns {Promise<boolean>} Whether the user can push to the repository.
 * @throws {Error} When the repository cannot be fetched at all, e.g. it doesn’t exist or the user
 * has no read access.
 * @see https://docs.github.com/en/rest/repos/repos#get-a-repository
 */
export const checkPushAccess = async () => {
  const { owner, repo } = repository;

  const result = /** @type {{ permissions?: { push?: boolean } }} */ (
    await fetchAPI(`/repos/${owner}/${repo}`)
  );

  return Boolean(result.permissions?.push);
};

/**
 * Create (or reuse) the user’s fork of the upstream repository, wait until it’s ready, and enable
 * open authoring mode. The forks endpoint is idempotent: if the user already has a fork, the
 * existing fork is returned.
 * @see https://docs.github.com/en/rest/repos/forks#create-a-fork
 */
export const ensureFork = async () => {
  const { owner, repo, branch } = repository;

  const fork = /** @type {{ owner: { login: string }, name: string, default_branch: string }} */ (
    await fetchAPI(`/repos/${owner}/${repo}/forks`, { method: 'POST', body: {} })
  );

  const forkOwner = fork.owner.login;
  const forkRepo = fork.name;
  const forkBranch = branch ?? fork.default_branch;

  // Forking happens asynchronously; wait until the fork’s Git data is available
  for (let attempt = 0; ; attempt += 1) {
    try {
      // eslint-disable-next-line no-await-in-loop
      await fetchAPI(`/repos/${forkOwner}/${forkRepo}/git/ref/heads/${forkBranch}`);
      break;
    } catch (ex) {
      if (attempt >= 15) {
        throw new Error('Timed out while waiting for the repository fork to be created.', {
          cause: ex,
        });
      }

      // eslint-disable-next-line no-await-in-loop
      await sleep(2000);
    }
  }

  Object.assign(openAuthoring, { enabled: true, forkOwner, forkRepo });
};

/**
 * Verify repository access, enabling the open authoring workflow if configured. With open authoring
 * enabled in the CMS configuration, users without push access get a fork created for them instead
 * of being rejected. Without the option, the original collaborator check applies.
 */
export const ensureRepositoryAccess = async () => {
  if (!isOpenAuthoringConfigured()) {
    await checkRepositoryAccess();

    return;
  }

  if (await checkPushAccess()) {
    openAuthoring.enabled = false;

    return;
  }

  await ensureFork();
};

/**
 * Notify the host application of the pull request associated with an open authoring commit via a
 * DOM event, so it can surface the pull request URL.
 * @param {object} detail Event detail.
 * @param {string} detail.url Pull request URL.
 * @param {number} detail.number Pull request number.
 * @param {boolean} detail.created `true` if the pull request was just created, `false` if the
 * commit was added to an existing pull request.
 */
export const notifyPullRequest = (detail) => {
  window.dispatchEvent(new CustomEvent('sveltia-cms:open-authoring-pull-request', { detail }));
};

/**
 * @typedef {object} OpenAuthoringPullRequest
 * @property {number} number Pull request number.
 * @property {string} title Pull request title.
 * @property {string} url Pull request URL.
 * @property {string} headRef Head branch name on the user’s fork.
 * @property {string} updatedAt Timestamp of the last update.
 */

/**
 * Fetch the user’s open pull requests against the upstream repository that originate from their
 * fork. Failures are swallowed so a save can always fall back to creating a new pull request.
 * @returns {Promise<OpenAuthoringPullRequest[]>} Open pull requests, most recently updated first.
 * @see https://docs.github.com/en/rest/pulls/pulls#list-pull-requests
 */
export const fetchOpenPullRequests = async () => {
  const { owner, repo } = repository;
  const { forkOwner, forkRepo } = openAuthoring;

  try {
    const results = /** @type {Record<string, any>[]} */ (
      await fetchAPI(`/repos/${owner}/${repo}/pulls?state=open&per_page=100`)
    );

    return results
      .filter((pr) => pr.head?.repo?.full_name === `${forkOwner}/${forkRepo}`)
      .map((pr) => ({
        number: pr.number,
        title: pr.title,
        url: pr.html_url,
        headRef: pr.head.ref,
        updatedAt: pr.updated_at,
      }))
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  } catch {
    return [];
  }
};

/**
 * Ask which pull request an open authoring commit should go to. If the user has open pull
 * requests, a cancelable `sveltia-cms:open-authoring-select-pull-request` event is dispatched with
 * the list and a `respond` callback; a host application can call `preventDefault()` and respond
 * asynchronously with a pull request to add the commit to, or `undefined` for a new one. Without a
 * host handler (or without open pull requests), a new pull request is created.
 * @returns {Promise<OpenAuthoringPullRequest | undefined>} The chosen pull request, or `undefined`
 * to create a new one.
 */
export const choosePullRequestTarget = async () => {
  const pullRequests = await fetchOpenPullRequests();

  if (!pullRequests.length) {
    return undefined;
  }

  return new Promise((resolve) => {
    /**
     * Resolve the choice made by the host application.
     * @param {OpenAuthoringPullRequest | undefined} pullRequest Chosen pull request, or
     * `undefined` to create a new one.
     * @returns {void}
     */
    const respond = (pullRequest) => resolve(pullRequest ?? undefined);

    const event = new CustomEvent('sveltia-cms:open-authoring-select-pull-request', {
      cancelable: true,
      detail: { pullRequests, respond },
    });

    // `dispatchEvent()` returns `false` when a listener called `preventDefault()`, meaning a host
    // handler takes over and will call `respond()`
    if (window.dispatchEvent(event)) {
      resolve(undefined);
    }
  });
};

/**
 * Prepare a commit onto the head branch of one of the user’s existing pull requests.
 * @param {OpenAuthoringPullRequest} pullRequest Pull request to add the commit to.
 * @returns {Promise<{ forkFullName: string, branchName: string, headSha: string,
 * pullRequest: OpenAuthoringPullRequest }>} The fork’s full name, the pull request’s head branch,
 * its current head commit SHA, and the pull request itself.
 */
export const prepareExistingPullRequestBranch = async (pullRequest) => {
  const { forkOwner, forkRepo } = openAuthoring;
  const forkFullName = `${forkOwner}/${forkRepo}`;

  const {
    object: { sha: headSha },
  } = /** @type {{ object: { sha: string } }} */ (
    await fetchAPI(`/repos/${forkFullName}/git/ref/heads/${pullRequest.headRef}`)
  );

  return { forkFullName, branchName: pullRequest.headRef, headSha, pullRequest };
};

/**
 * Create a unique branch name for an open authoring commit.
 * @param {FileChange[]} changes File changes to be saved.
 * @returns {string} Branch name.
 */
export const createBranchName = (changes) => {
  const [firstSlug] = changes.map(({ slug }) => slug).filter(Boolean);
  const base = (firstSlug ?? 'changes').toLowerCase().replace(/[^a-z0-9-]+/g, '-');
  const suffix = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  return `sveltia-cms/${base}-${suffix}`.slice(0, 250);
};

/**
 * Prepare a new branch on the user’s fork for an open authoring commit: sync the fork’s base
 * branch with upstream, then create a uniquely named branch off its head.
 * @param {FileChange[]} changes File changes to be saved.
 * @returns {Promise<{ forkFullName: string, branchName: string, headSha: string }>} The fork’s
 * full name (`owner/repo`), the new branch name, and the head commit SHA the branch points at.
 * @see https://docs.github.com/en/rest/branches/branches#sync-a-fork-branch-with-the-upstream-repository
 * @see https://docs.github.com/en/rest/git/refs#create-a-reference
 */
export const prepareForkBranch = async (changes) => {
  const { branch } = repository;
  const { forkOwner, forkRepo } = openAuthoring;
  const forkFullName = `${forkOwner}/${forkRepo}`;

  // Fast-forward the fork’s base branch to the upstream head. This can fail (409) if the fork’s
  // branch has diverged from upstream; in that case we still branch off the fork’s current head.
  try {
    await fetchAPI(`/repos/${forkFullName}/merge-upstream`, {
      method: 'POST',
      body: { branch },
      responseType: 'raw',
    });
  } catch {
    //
  }

  const {
    object: { sha: headSha },
  } = /** @type {{ object: { sha: string } }} */ (
    await fetchAPI(`/repos/${forkFullName}/git/ref/heads/${branch}`)
  );

  const branchName = createBranchName(changes);

  await fetchAPI(`/repos/${forkFullName}/git/refs`, {
    method: 'POST',
    body: { ref: `refs/heads/${branchName}`, sha: headSha },
  });

  return { forkFullName, branchName, headSha };
};

/**
 * Open a pull request from a branch on the user’s fork against the upstream base branch, and
 * notify the host application via a DOM event so it can surface the pull request URL.
 * @param {object} args Arguments.
 * @param {string} args.branchName Branch name on the fork.
 * @param {string} args.title Pull request title.
 * @param {FileChange[]} args.changes File changes included in the pull request.
 * @returns {Promise<{ url: string, number: number }>} Pull request URL and number.
 * @see https://docs.github.com/en/rest/pulls/pulls#create-a-pull-request
 */
export const createPullRequest = async ({ branchName, title, changes }) => {
  const { owner, repo, branch } = repository;
  const { forkOwner } = openAuthoring;

  const changeList = changes
    .map(({ action, path, previousPath }) =>
      previousPath ? `- ${action}: ${previousPath} → ${path}` : `- ${action}: ${path}`,
    )
    .join('\n');

  const { html_url: url, number } = /** @type {{ html_url: string, number: number }} */ (
    await fetchAPI(`/repos/${owner}/${repo}/pulls`, {
      method: 'POST',
      body: {
        title,
        head: `${forkOwner}:${branchName}`,
        base: branch,
        body: `Submitted via Sveltia CMS open authoring.\n\n${changeList}`,
        maintainer_can_modify: true,
      },
    })
  );

  notifyPullRequest({ url, number, created: true });

  return { url, number };
};
