const { execFileSync } = require("node:child_process");
const { appendFileSync } = require("node:fs");
const { env } = require("node:process");

const stable = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;

function readJson(command, args) {
    return JSON.parse(execFileSync(command, args, { encoding: "utf8" }));
}

function releaseVersion({ repo, sha, before }, { name, version }, read = readJson) {
    if (name !== "xrm-mock" || !stable.test(version)) return;

    // GitHub returns the resulting commit SHA for merge, squash and rebase merges.
    const pulls = read("gh", ["api", `repos/${repo}/commits/${sha}/pulls`]);
    if (!pulls.some(pr => pr.merged_at && pr.base.ref === "master" && pr.merge_commit_sha === sha)) return;

    // Stable versions contain only three numeric components, so 3.10 sorts after 3.9.
    const sameOrNewer = v => stable.test(v) && v.localeCompare(version, "en", { numeric: true }) >= 0;
    const previous = read("git", ["show", `${before}:package.json`]);
    if (sameOrNewer(previous.version)) return;

    // Let registry failures fail CI. An unavailable registry can't establish eligibility.
    const versions = read("npm", ["view", name, "versions", "--json", "--prefer-online",
        "--registry=https://registry.npmjs.org/"]);
    if (versions.some(sameOrNewer)) return;
    return version;
}

if (require.main === module) {
    const version = releaseVersion({
        repo: env.GITHUB_REPOSITORY,
        sha: env.GITHUB_SHA,
        before: env.BEFORE_SHA,
    }, require("../package.json"));
    if (version) appendFileSync(env.GITHUB_OUTPUT, `version=${version}\n`);
}

module.exports = { releaseVersion };
