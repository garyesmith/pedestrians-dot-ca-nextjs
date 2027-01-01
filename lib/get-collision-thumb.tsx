"use server";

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

export async function getCollisionThumb(collisionId:string, sourceUrl:string) {
    
    let originalImgUrl:string = "";

    console.log("Getting collision thumb from " + sourceUrl);

    // first, obtain the og:image URL from the page's fb or twitter meta
    try {
        const start = performance.now();
        const response = await fetch(sourceUrl, {
            cache: "no-store",
            headers: {
                "User-Agent":
                "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/138.0.0.0 Safari/537.36",
                "Accept":
                "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
                "Accept-Language": "en-CA,en;q=0.9",
            },
        });
        console.log("fetch:", performance.now() - start);
        const html = await response.text();
        console.log(html.includes('property="og:image"'));
        console.log(html.includes('twitter:image'));
        console.log("text:", performance.now() - start);
        const $ = cheerio.load(html);
        console.log("parse:", performance.now() - start);
        originalImgUrl =
            $('meta[property="og:image"]').attr("content") ||
            $('meta[name="og:image"]').attr("content") ||
            $('meta[name="twitter:image"]').attr("content") ||
            $('meta[property="twitter:image"]').attr("content") ||
            "";
    } catch (err) {
        console.log("CATCH!");
        console.error(err);
        if (err instanceof Error) {
            console.error(err.message);
            console.error(err.cause);
        }
    }

    console.log("originalImgUrl="+originalImgUrl);
    if (originalImgUrl == null || !originalImgUrl.length) {
        console.error("Could not get meta image URL (2).");
        return '';
    }

    let baseUrl=process.env.DEPLOYED_URL;
    
    // if found, call the local API endpoint to download the original image, resize it to 250x250,
    // upload it to the Supabase file storage, stash its URL in the supabase collision's record
    try {
      console.log("fetching from " + `${baseUrl}/api/resize-image`);
      const cookieStore = await cookies();

      // format cookies into header string format
      const cookieHeader = cookieStore
        .getAll()
        .map((cookie) => `${cookie.name}=${cookie.value}`)
        .join('; ');

      // make api call to resize the image
      const response = await fetch(`${baseUrl}/api/resize-image`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Cookie': cookieHeader 
        },
        body: JSON.stringify({
          url: originalImgUrl,
          id: collisionId,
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