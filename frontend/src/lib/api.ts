export async function getArticle(slug: string) {
    const baseUrl = process.env.STRAPI_URL || 'http://localhost:1337';
    const params = new URLSearchParams({
        'filters[slug][$eq]': slug,
        'populate[0]': 'cover',
        'populate[1]': 'author',
        'populate[2]': 'category',
        'populate[3]': 'blocks',
        'populate[4]': 'blocks.file',
        'populate[5]': 'blocks.files',
    });
    const url = `${baseUrl}/api/articles?${params.toString()}`;
    try {
        const res = await fetch(url, { cache: 'no-store' });
        if (!res.ok) {
            console.error('getArticle fail', res.status, res.statusText);
            return null;
        }
        const json = await res.json();
        const item = json.data?.[0];
        if (!item) return null;
        // Strapi v5: item đã phẳng (không còn attributes)
        return item; // có item.id (number)
    } catch (e) {
        console.error('getArticle error', e);
        return null;
    }
}

export async function getCommentsByArticleId(articleId: number | string) {
    const baseUrl = process.env.STRAPI_URL || 'http://localhost:1337';
    const num = Number(articleId);
    if (!Number.isInteger(num)) {
        console.warn('getCommentsByArticleId: articleId invalid', articleId);
        return [];
    }
    const params = new URLSearchParams({
        'filters[article][id][$eq]': String(num),
        'filters[approved][$eq]': 'true',
        'sort[0]': 'id:desc',
        'populate[0]': 'article'
    });
    const url = `${baseUrl}/api/comments?${params.toString()}`;
    try {
        const res = await fetch(url, { cache: 'no-store' });
        if (!res.ok) return [];
        const data = await res.json();
        return data.data || [];
    } catch (e) {
        console.error('getCommentsByArticleId error', e);
        return [];
    }
}

export async function postComment(articleId: number | string, name: string, content: string) {
    const baseUrl = process.env.STRAPI_URL || 'http://localhost:1337';
    const url = `${baseUrl}/api/comments`;
    const num = Number(articleId);
    if (!Number.isInteger(num)) {
        console.error('postComment: invalid articleId', articleId);
        return null;
    }
    const payload = {
        data: {
            article: num,
            name: name.trim(),
            content: content.trim(),
            approved: true
        }
    };
    console.log('POST /comments payload', payload);
    console.log('Sending comment payload:', payload);
    try {
        const res = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        });
        const txt = await res.text();
        if (!res.ok) {
            console.error('postComment fail', res.status, res.statusText, txt);
            return null;
        }
        return JSON.parse(txt);
    } catch (e) {
        console.error('postComment error', e);
        return null;
    }
}