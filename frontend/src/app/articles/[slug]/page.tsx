"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { getArticle, getCommentsByArticleId, postComment } from '@/lib/api';
import BlockRenderer from '@/components/ui/BlockRenderer';

export default function ArticlePage() {
    const params = useParams();
    const [article, setArticle] = useState<any>(null);
    const [comments, setComments] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [commentName, setCommentName] = useState('');
    const [commentContent, setCommentContent] = useState('');
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        (async () => {
            setLoading(true);
            const data = await getArticle(params.slug as string);
            console.log('Article fetched:', data);
            setArticle(data);
            setLoading(false);
            if (data?.id) {
                const list = await getCommentsByArticleId(data.id);
                console.log('Initial comments:', list);
                setComments(list);
            } else {
                console.warn('Article has no numeric id');
            }
        })();
    }, [params.slug]);

    const handleSubmitComment = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!article?.id || !Number.isInteger(article.id)) {
            console.error('Cannot submit comment: invalid article.id', article?.id);
            return;
        }
        if (!commentName.trim() || !commentContent.trim()) return;
        setSubmitting(true);
        const res = await postComment(article.id, commentName, commentContent);
        if (res) {
            const newComments = await getCommentsByArticleId(article.id);
            setComments(newComments);
            setCommentName('');
            setCommentContent('');
        }
        setSubmitting(false);
    };

    if (loading) return <main><div style={{ textAlign: 'center', marginTop: 40 }}>Loading...</div></main>;
    if (!article) return <main><h1>Article not found</h1></main>;

    const { title, description, cover, author, blocks } = article;

    return (
        <main className="p-6">
            <h1 className="text-3xl font-bold mb-4">{title || 'No title'}</h1>
            {description && <h2 className="text-lg mb-4">{description}</h2>}
            {cover?.url && (
                <img
                    src={cover.url.startsWith('http') ? cover.url : 'http://localhost:1337' + cover.url}
                    alt={cover.alternativeText || title || ''}
                    style={{ maxWidth: 600, margin: '16px 0' }}
                />
            )}
            {author?.name && <div className="mb-4">By: {author.name}</div>}
            <BlockRenderer blocks={blocks || []} />

            <section className="mt-10">
                <h2 className="text-xl font-semibold mb-4">Comments</h2>
                <form onSubmit={handleSubmitComment} className="mb-6 flex flex-col gap-2 max-w-xl">
                    <input
                        type="text"
                        placeholder="Your name"
                        value={commentName}
                        onChange={e => setCommentName(e.target.value)}
                        required
                        className="border p-2 rounded"
                    />
                    <textarea
                        placeholder="Your comment"
                        value={commentContent}
                        onChange={e => setCommentContent(e.target.value)}
                        required
                        className="border p-2 rounded min-h-[80px]"
                    />
                    <button type="submit" disabled={submitting} className="p-2 bg-black text-white rounded">
                        {submitting ? 'Sending...' : 'Send'}
                    </button>
                </form>
                {comments.length === 0 && <p>No comments yet.</p>}
                <div className="space-y-3">
                    {comments.map((c: any) => (
                        <div key={c.id} className="mb-2 p-3 border rounded bg-gray-50">
                            <div className="font-bold">{c.name}</div>
                            <div className="text-gray-700 whitespace-pre-line">{c.content}</div>
                        </div>
                    ))}
                </div>
            </section>
        </main>
    );
}