'use client';
import { useState, useEffect } from 'react';
import { postComment, getCommentsByArticleId } from '@/lib/api';

interface CommentItem {
    id: number;
    name?: string;
    content?: string;
    // thêm trường khác nếu cần
}

export function CommentSection({ articleId }: { articleId: number }) {
    const [list, setList] = useState<CommentItem[]>([]);
    const [name, setName] = useState('');
    const [content, setContent] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (!articleId || !Number.isInteger(articleId)) {
            console.warn('CommentSection: articleId không hợp lệ', articleId);
            return;
        }
        (async () => {
            const data = await getCommentsByArticleId(articleId);
            setList(data);
        })();
    }, [articleId]);

    const submit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!articleId || !Number.isInteger(articleId)) {
            console.error('Không có articleId hợp lệ khi submit comment:', articleId);
            return;
        }
        if (!name.trim() || !content.trim()) return;

        setLoading(true);
        const res = await postComment(articleId, name, content);
        if (res) {
            const data = await getCommentsByArticleId(articleId);
            setList(data);
            setName('');
            setContent('');
        }
        setLoading(false);
    };

    return (
        <section className="mt-10">
            <h2 className="text-xl font-semibold mb-3">Comments</h2>
            <form onSubmit={submit} className="flex gap-2 mb-4 flex-wrap">
                <input
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="Your name"
                    className="border px-2 py-1 rounded"
                    required
                />
                <textarea
                    value={content}
                    onChange={e => setContent(e.target.value)}
                    placeholder="Your comment"
                    className="border px-2 py-1 rounded min-w-[240px]"
                    required
                />
                <button
                    type="submit"
                    disabled={loading}
                    className="bg-black text-white px-4 py-1 rounded"
                >
                    {loading ? 'Sending...' : 'Send'}
                </button>
            </form>
            <div className="space-y-3">
                {list.length === 0 && <p>No comments yet.</p>}
                {list.map(c => (
                    <div key={c.id} className="border rounded p-2">
                        <div className="font-semibold">{c.name}</div>
                        <div className="text-sm whitespace-pre-line">{c.content}</div>
                    </div>
                ))}
            </div>
        </section>
    );
}

// Sau khi fetch article:
// <CommentSection articleId={article.id} />