export const prUrl = (repo: string, n: number) => `https://github.com/${repo}/pull/${n}`;
/** GitHub's own list of my merged pull requests in a repository. */
export const listUrl = (repo: string) =>
	`https://github.com/${repo}/pulls?q=${encodeURIComponent('is:pr author:LordCheta is:merged')}`;
