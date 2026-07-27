"use server";

export const dynamic = 'force-dynamic';

import * as cheerio from "cheerio";
import { cookies } from "next/headers";

interface ResizeImageResponse {
  success: boolean;
  publicUrl: string;
  dbData: any[];
}

interface ErrorResponse {
  error: string;
}

function getBaseUrl() {
  if (typeof window !== "undefined") return "";
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return `http://localhost:3000`;
}

export async function getArticleThumb(articleId:string, articleUrl:string) {
    
    console.log("articleUrl="+articleUrl);
    console.log('VERCEL URL is ' + getBaseUrl());

    let originalImgUrl:string = "";

    // first, obtain the og:image URL from the page's meta
    console.log("let's get og:image...");
    try {
        const response = await fetch(articleUrl, {
            headers: {
            "User-Agent":
                "Mozilla/5.0 (compatible; MetadataFetcher/1.0)",
            },
        });
        const html = await response.text();
        const $ = cheerio.load(html);
        originalImgUrl =
            $('meta[property="og:image"]').attr("content") ||
            $('meta[name="og:image"]').attr("content") ||
            "";
    } catch (error) {
        if (error instanceof Error) {
            console.error(error.message);
            return '';
        } else {
            console.error("Could not get facebook image URL.");
            return '';
        }
    }

    if (originalImgUrl == null || !originalImgUrl.length) {
        return '';
    }

    console.log("Got og:image = " + originalImgUrl);

    let baseUrl=getBaseUrl();
    
    console.log("baseUrl="+baseUrl);
    console.log("API url="+`${baseUrl}/api/resize-image`);

    // if found, call the local API endpoint to download the original image, resize it to 250x250,
    // upload it to the Supabase file storage, stash its URL in the supabase article's record
    try {
        const cookieStore = await cookies();
        const response = await fetch(`${baseUrl}/api/resize-image`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json',
                    Cookie: cookieStore.toString() 
         },
        body: JSON.stringify({
            url: originalImgUrl,
            id: articleId,
        }),
        });

        const data = (await response.json()) as ResizeImageResponse | ErrorResponse;

      if ('success' in data && data.success) {
        console.log("resize-image API call succeeded.");
        return data.publicUrl;
      } else {
        console.log("resize-image API call failed.");
        return '';
      }

    } catch (error) {
      console.error('Error executing image processing:', error);
    } 

}