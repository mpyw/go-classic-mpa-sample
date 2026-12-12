import { describe, expect, it } from 'vitest';

import type { IssueComment, IssueDetail } from '../../../types';
import { issueDetailChangeKind, type IssueDetailSnapshot } from '../issueDetailChange';

const issue: IssueDetail = {
    id: 1,
    title: 'Issue title',
    body: 'Issue body',
    status: 'open',
    version: 1,
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
    authorName: 'alice',
    labels: [],
};

function comment(id: number, overrides: Partial<IssueComment> = {}): IssueComment {
    return {
        id,
        body: `comment ${id}`,
        version: 1,
        createdAt: '2026-01-01T00:00:00Z',
        editedAt: null,
        authorName: 'alice',
        hidden: false,
        hiddenReason: '',
        hiddenReasonText: '',
        urls: {
            update: `/comments/${id}`,
            destroy: `/comments/${id}`,
            hide: `/comments/${id}/hide`,
            unhide: `/comments/${id}/unhide`,
        },
        ...overrides,
    };
}

function snapshot(overrides: Partial<IssueDetailSnapshot> = {}): IssueDetailSnapshot {
    return {
        issue,
        comments: [comment(1)],
        ...overrides,
    };
}

describe('issueDetailChangeKind', () => {
    it('treats equal snapshots as unchanged', () => {
        expect(issueDetailChangeKind(snapshot(), snapshot())).toBe('unchanged');
    });

    it('treats a pure added comment as a new comment even when the issue timestamp moved', () => {
        const after = snapshot({
            issue: { ...issue, updatedAt: '2026-01-02T00:00:00Z' },
            comments: [comment(1), comment(2)],
        });
        expect(issueDetailChangeKind(snapshot(), after)).toBe('new-comment');
    });

    it('keeps an added comment mixed with an issue status change generic', () => {
        const after = snapshot({
            issue: { ...issue, status: 'closed', version: 2 },
            comments: [comment(1), comment(2)],
        });
        expect(issueDetailChangeKind(snapshot(), after)).toBe('generic');
    });

    it('keeps an issue status-only change generic', () => {
        const after = snapshot({ issue: { ...issue, status: 'closed', version: 2 } });
        expect(issueDetailChangeKind(snapshot(), after)).toBe('generic');
    });

    it('keeps an issue edit generic', () => {
        const after = snapshot({ issue: { ...issue, title: 'Edited title', version: 2 } });
        expect(issueDetailChangeKind(snapshot(), after)).toBe('generic');
    });

    it('keeps a comment edit generic', () => {
        const after = snapshot({ comments: [comment(1, { body: 'edited', editedAt: '2026-01-02T00:00:00Z' })] });
        expect(issueDetailChangeKind(snapshot(), after)).toBe('generic');
    });

    it('keeps a hidden comment generic', () => {
        const after = snapshot({ comments: [comment(1, { hidden: true, hiddenReason: 'spam' })] });
        expect(issueDetailChangeKind(snapshot(), after)).toBe('generic');
    });

    it('keeps a removed comment generic', () => {
        expect(issueDetailChangeKind(snapshot(), snapshot({ comments: [] }))).toBe('generic');
    });
});
