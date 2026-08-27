'use client';

import { useState } from 'react';

interface ContentPreviewProps {
  url: string;
}

export default function ContentPreview({ url }: ContentPreviewProps) {
  const [textContent, setTextContent] = useState('');
  const [publishedDate, setPublishedDate] = useState('');

  const domain=url.replace('http:','https:')
                  .replace("https://","")
                  .replace("www.","")
                  .split('/')[0];
          
  const startFetching = async () => {
    const response = await fetch(
      `/api/page-text?url=${encodeURIComponent(url)}`
    );

    if (!response.ok) {
      throw new Error('Failed to fetch page text');
    }

    const { text, publishedDate } = await response.json();

    const cleanText = text
      .replace(/\t+/g, '')
      .replace(/\n{3,}/g, '\n\n');

    if (cleanText?.length) {
      setTextContent(cleanText);
      setPublishedDate(publishedDate);
    }

    if (cleanText?.length) {
      setTextContent(cleanText);
    }
  };

  return (
    <div className="w-full h-full m-0 p-0">
      {publishedDate && (
        <div className="text-base text-black font-bold">
          Published: {publishedDate}
        </div>
      )}

      {textContent.length > 0 && (
        <div className="max-h-[250px] overflow-y-auto">
          <pre className="w-full h-full text-sm font-mono text-gray-800 whitespace-pre-wrap break-words leading-tight">
            {textContent
      }</pre>
        </div>
      )}

      {textContent.length === 0 && (
        <button 
          className="bg-sky-500 hover:bg-sky-700 text-sm text-white font-bold py-1 px-2 rounded float-left"
          onClick={startFetching}>
            FETCH from {domain} ↴
        </button>
      )}
    </div>
  );
}