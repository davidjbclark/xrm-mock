import { releaseVersion } from "../../scripts/npm-release.cjs";

describe("npm release eligibility", () => {
    const repo = "davidjbclark/xrm-mock";
    const sha = "a".repeat(40);
    const before = "b".repeat(40);
    const push = { repo, sha, before };
    const merged = { base: { ref: "main" }, merged_at: "2026-01-01", merge_commit_sha: sha };
    const candidate = { name: "xrm-mock", version: "3.10.0" };

    function sources(pulls = [merged], previous = "3.9.0", versions = [previous]) {
        return jest.fn((command: string) => {
            if (command === "gh") return pulls;
            if (command === "git") return { version: previous };
            if (command === "npm") return versions;
            throw new Error("Unexpected command");
        });
    }

    it("accepts a new stable version on the exact PR commit merged into main", () => {
        const run = sources([merged], "3.9.0", ["3.9.0", "4.0.0-beta.1"]);
        expect(releaseVersion(push, candidate, run)).toBe("3.10.0");
        expect(run).toHaveBeenCalledWith("gh", ["api", `repos/${repo}/commits/${sha}/pulls`]);
        expect(run).toHaveBeenCalledWith("git", ["show", `${before}:package.json`]);
    });

    it.each([
        { reason: "direct push", pulls: [] },
        { reason: "unmerged PR", pulls: [{ ...merged, merged_at: "" }] },
        { reason: "different branch", pulls: [{ ...merged, base: { ref: "dev" } }] },
        { reason: "former default branch", pulls: [{ ...merged, base: { ref: "master" } }] },
        { reason: "different merge", pulls: [{ ...merged, merge_commit_sha: before }] },
    ])("skips a $reason", ({ pulls }) => {
        expect(releaseVersion(push, candidate, sources(pulls))).toBeUndefined();
    });

    it("requires a version change in this merge and skips reruns or older releases", () => {
        expect(releaseVersion(push, candidate, sources([merged], candidate.version, ["3.9.0"]))).toBeUndefined();
        expect(releaseVersion(push, candidate, sources([merged], "3.11.0", ["3.9.0"]))).toBeUndefined();
        expect(releaseVersion(push, candidate, sources([merged], "3.9.0", ["3.10.0"]))).toBeUndefined();
        expect(releaseVersion(push, candidate, sources([merged], "3.9.0", ["3.11.0"]))).toBeUndefined();
    });

    it("never publishes a prerelease or another package as latest", () => {
        expect(releaseVersion(push, { ...candidate, version: "3.10.0-rc.1" }, sources())).toBeUndefined();
        expect(releaseVersion(push, { ...candidate, name: "other" }, sources())).toBeUndefined();
    });

    it("fails closed on registry errors", () => {
        const read = sources();
        const run = (command: string) => {
            if (command === "npm") throw new Error("Registry unavailable");
            return read(command);
        };
        expect(() => releaseVersion(push, candidate, run)).toThrow("Registry unavailable");
    });
});
