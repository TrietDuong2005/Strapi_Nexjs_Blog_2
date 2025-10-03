import Image from 'next/image';
import ReactMarkdown from 'react-markdown';
import { useState } from 'react';


// types/strapi.ts

export type TextBlock = {
    __component: "blocks.text";
    id: number;
    body: string;
};

export type ImageBlock = {
    __component: "blocks.image";
    id: number;
    url: string;
};

export type Block = TextBlock | ImageBlock;

export interface Article {
    id: number;
    attributes: {
        title: string;
        content: Block[];
    };
}


type BlockRendererProps = {
    blocks: any[];
};

const baseUrl = 'http://localhost:1337';

export default function BlockRenderer({ blocks }: BlockRendererProps) {
    if (!blocks || !Array.isArray(blocks)) return null;
    return (
        <>
            {blocks.map((block, blockIdx) => {
                switch (block.__component) {
                    case 'blocks.rich-text':
                    case 'shared.rich-text':
                        // Render markdown bằng react-markdown cho đẹp
                        return (
                            <div key={`rich-text-${block.id}-${blockIdx}`} style={{ margin: '16px 0' }}>
                                <ReactMarkdown>{block.body || ''}</ReactMarkdown>
                            </div>
                        );
                    case 'blocks.quote':
                    case 'shared.quote':
                        return (
                            <blockquote key={`quote-${block.id}-${blockIdx}`} style={{ borderLeft: '4px solid #ccc', paddingLeft: 16, margin: '16px 0' }}>
                                <p>{block.body || block.text}</p>
                                {block.title && <footer><i>{block.title}</i></footer>}
                            </blockquote>
                        );
                    case 'blocks.media':
                    case 'shared.media':
                        // Hỗ trợ media dạng file (Strapi dynamic zone)
                        if (block.file && block.file.url) {
                            const url = block.file.url;
                            const alt = block.file.alternativeText || '';
                            return (
                                <Image
                                    key={`media-file-${block.id}-${blockIdx}`}
                                    src={url.startsWith('http') ? url : baseUrl + url}
                                    alt={alt}
                                    width={800}
                                    height={600}
                                />
                            );
                        }
                        // Hỗ trợ media dạng media.data.attributes.url (chuẩn Strapi v4)
                        if (block.media && block.media.data && block.media.data.attributes && block.media.data.attributes.url) {
                            const url = block.media.data.attributes.url;
                            const alt = block.media.data.attributes.alternativeText || '';
                            return (
                                <Image
                                    key={`media-attr-${block.id}-${blockIdx}`}
                                    src={url.startsWith('http') ? url : baseUrl + url}
                                    alt={alt}
                                    width={800}
                                    height={600}
                                />
                            );
                        }
                        // Hỗ trợ media dạng media.url (fallback)
                        if (block.media && block.media.url) {
                            const url = block.media.url;
                            const alt = block.media.alternativeText || '';
                            return (
                                <Image
                                    key={`media-url-${block.id}-${blockIdx}`}
                                    src={url.startsWith('http') ? url : baseUrl + url}
                                    alt={alt}
                                    width={800}
                                    height={600}
                                />
                            );
                        }
                        return null;
                    case 'blocks.slider':
                    case 'shared.slider': {
                        let images: any[] = [];
                        if (block.files && block.files.data && Array.isArray(block.files.data)) {
                            images = block.files.data.map((d: any) => d.attributes || d);
                        } else if (Array.isArray(block.files)) {
                            images = block.files;
                        } else if (Array.isArray(block.file)) {
                            images = block.file;
                        } else if (block.file && typeof block.file === 'object') {
                            images = [block.file];
                        } else if (block.media && Array.isArray(block.media)) {
                            images = block.media;
                        } else if (block.media && block.media.data) {
                            if (Array.isArray(block.media.data)) {
                                images = block.media.data.map((d: any) => d.attributes || d);
                            } else if (block.media.data.attributes) {
                                images = [block.media.data.attributes];
                            }
                        }
                        // Slider UI
                        const [current, setCurrent] = useState(0);
                        if (images.length > 0) {
                            const goPrev = () => setCurrent((prev) => (prev === 0 ? images.length - 1 : prev - 1));
                            const goNext = () => setCurrent((prev) => (prev === images.length - 1 ? 0 : prev + 1));
                            const img = images[current];
                            const url = img.url || (img?.file?.url);
                            const alt = img.alternativeText || img.caption || '';
                            return (
                                <div key={`slider-block-${block.id}-${blockIdx}`} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', margin: '16px 0' }}>
                                    <div style={{ position: 'relative', width: 320, height: 220 }}>
                                        <button onClick={goPrev} style={{ position: 'absolute', left: 0, top: '50%', transform: 'translateY(-50%)', zIndex: 2, background: '#fff', border: '1px solid #ccc', borderRadius: '50%', width: 32, height: 32, cursor: 'pointer' }}>&lt;</button>
                                        {url && (
                                            <Image
                                                key={`slider-img-${block.id}-${blockIdx}-${current}`}
                                                src={url.startsWith('http') ? url : baseUrl + url}
                                                alt={alt}
                                                width={320}
                                                height={220}
                                                style={{ borderRadius: 8, objectFit: 'cover', display: 'block', margin: '0 auto' }}
                                            />
                                        )}
                                        <button onClick={goNext} style={{ position: 'absolute', right: 0, top: '50%', transform: 'translateY(-50%)', zIndex: 2, background: '#fff', border: '1px solid #ccc', borderRadius: '50%', width: 32, height: 32, cursor: 'pointer' }}>&gt;</button>
                                    </div>
                                    <div style={{ marginTop: 8, fontSize: 14, color: '#888' }}>{current + 1} / {images.length}</div>
                                </div>
                            );
                        }
                        return <div key={`slider-block-${block.id}-${blockIdx}`}>[Slider block]</div>;
                    }
                    default:
                        return null;
                }
            })}
        </>
    );
}
