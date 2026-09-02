"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache"; 
import { addCollision } from "@/lib/models/collisions"
import { getDomainFromUrl } from "@/lib/get-domain-from-url";
import getSources from "@/lib/models/sources";

export type FormState = {
    success: boolean;
    message: string;
};

export async function submitAddArticleForm(prevState: FormState, formData: FormData): Promise<FormState> {

    const url = formData.get('add-url') as string;

    const sources = await getSources();

    const domain = getDomainFromUrl(url, sources);

    let title='';

    // try to obtain the title from the remote page
    try {
        const response = await fetch(url);
        const html = await response.text();
        const match = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
        title = match?.[1]?.trim() ?? "";
        console.log("obtained title: " + title);
    } catch (e) {
        console.log("failed to obtain title");
        title='Article from ' + domain;
    }

    // if no title was obtained, give it default one
    if (!title.length) {
        title='Article from ' + domain;
        console.log("title was empty, is now: " + title);
    }

    // remove junk text news sites sometimes append to the end of page titles
    title=title.split("|")[0];
    title=title.split(" - ")[0];
    title=title.trim();

    // attempt to add new article
    try {
        const success = await addCollision(url, title);
        if (success) {
            return {
                success: true,
                message: "New article added."
            };
        }

    } catch (e: unknown) {
        console.log(e);

        // check for code 23505, which is 'violates unique contraint'
        if (typeof e === "object" && e !== null && "code" in e && e.code === "23505") {
            return {
                success: false,
                message: "An article with this URL already exists."
            };
        }
    }

    return {
        success: false,
        message: `Failed to add new article.`
    };

};
