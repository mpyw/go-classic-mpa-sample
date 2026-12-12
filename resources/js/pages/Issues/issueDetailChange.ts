import { stableSnapshot } from '../../lib/page';
import type { IssueComment, IssueDetail } from '../../types';

export type IssueDetailSnapshot = {
    comments: IssueComment[];
    issue: IssueDetail;
};

export type IssueDetailChangeKind = 'generic' | 'new-comment' | 'unchanged';

function snapshotForChangeKind(snapshot: IssueDetailSnapshot): IssueDetailSnapshot {
    // Comment creation bumps the parent issue timestamp as a side effect. That
    // timestamp alone must not turn a pure comment addition into a generic edit.
    return { ...snapshot, issue: { ...snapshot.issue, updatedAt: '' } };
}

export function issueDetailChangeKind(before: IssueDetailSnapshot, after: IssueDetailSnapshot): IssueDetailChangeKind {
    const normalizedBefore = snapshotForChangeKind(before);
    const normalizedAfter = snapshotForChangeKind(after);
    const beforeSnapshot = stableSnapshot(normalizedBefore);
    if (beforeSnapshot === stableSnapshot(normalizedAfter)) return 'unchanged';

    const beforeCommentIDs = new Set(before.comments.map((comment) => comment.id));
    const addedComments = after.comments.filter((comment) => !beforeCommentIDs.has(comment.id));
    if (addedComments.length > 0) {
        const afterWithoutAddedComments = {
            ...normalizedAfter,
            comments: normalizedAfter.comments.filter((comment) => beforeCommentIDs.has(comment.id)),
        };
        if (beforeSnapshot === stableSnapshot(afterWithoutAddedComments)) return 'new-comment';
    }
    return 'generic';
}
