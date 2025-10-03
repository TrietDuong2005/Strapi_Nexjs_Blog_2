'use client';

import { JSX, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";

export interface Article {
  id: string;
  title: string;
  content: string;
  cover: any;
  publishedAt: Date;
  slug: string;
}

const baseUrl = "http://localhost:1337";

export default function HomePage() {
  const [articles, setArticles] = useState<Article[]>([]);

  const getArticles = async () => {
    const response = await fetch(`${baseUrl}/api/articles?populate=*`);
    const data = await response.json();
    setArticles(data.data);
  };
  const formatDate = (date: Date) => {
    const options: Intl.DateTimeFormatOptions = {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    };
    return new Date(date).toLocaleDateString("en-US", options);
  };

  useEffect(() => {
    getArticles();
  }, []);
  return (
    <div className="p-6">
      {/* <h1 className="text-4xl font-bold mb-8">Next.js and Strapi Integration</h1> */}
      <div>
        <h2 className="text-3xl font-semibold mb-6">Articles</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {articles.map((article) => (
            <article
              key={article.id}
              className="bg-white shadow-md rounded-lg overflow-hidden"
            >
              <Image
                className="w-full h-48 object-cover"
                src={baseUrl + article.cover.url}
                alt={article.title}
                width={180}
                height={38}
                priority
              />
              <div className="p-4">
                <h3 className="text-lg font-bold mb-2">
                  <Link href={`/articles/${article.slug}`}>
                    {article.title}
                  </Link>
                </h3>
                <p className="text-gray-600 mb-4">{article.content}</p>
                <p className="text-sm text-gray-500">
                  Published: {formatDate(article.publishedAt)}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  )
}
