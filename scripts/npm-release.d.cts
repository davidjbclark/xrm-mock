export interface ReleasePush {
    repo: string;
    sha: string;
    before: string;
}

export interface ReleasePackage {
    name: string;
    version: string;
}

export interface ReleasePull {
    base: { ref: string };
    merged_at: string | null;
    merge_commit_sha: string | null;
}

// The reader supplies JSON from gh, git or npm; their commands determine the shape.
export type ReleaseRead = (command: string, args: string[]) => ReleasePull[] | { version: string } | string[];

export function releaseVersion(push: ReleasePush, candidate: ReleasePackage, read?: ReleaseRead): string | undefined;
