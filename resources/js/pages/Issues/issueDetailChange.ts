import { stableSnapshot } from '../../lib/page';
import type { IssueComment, IssueDetail } from '../../types';

export type IssueDetailSnapshot = {
    comments: IssueComment[];
    issue: IssueDetail;
};

export type IssueDetailChangeKind = 'generic' | 'new-comment' | 'unchanged';

export function issueDetailChangeKind(before: IssueDetailSnapshot, after: IssueDetailSnapshot): IssueDetailChangeKind {
    const beforeSnapshot = stableSnapshot(before);
    if (beforeSnapshot === stableSnapshot(after)) return 'unchanged';

    const beforeCommentIDs = new Set(before.comments.map((comment) => comment.id));
    const addedComments = after.comments.filter((comment) => !beforeCommentIDs.has(comment.id));
    if (addedComments.length > 0) {
        const afterWithoutAddedComments = {
            ...after,
            comments: after.comments.filter((comment) => beforeCommentIDs.has(comment.id)),
        };
        if (beforeSnapshot === stableSnapshot(afterWithoutAddedComments)) return 'new-comment';
    }
    return 'generic';
}
