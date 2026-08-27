
import { SourceRecord } from "@/lib/types/sources";

// Obtain the proper name of a news source from its domain
// Values are stored in the supabase 'sources' table, read at page level
export function getDomainFromUrl(url:string, sources:SourceRecord[]) {
    try {
        url=url.replace('http:','https:')
                .replace("https://","")
                .replace("www.","")
                .split('/')[0];
    } catch(error) {
        console.log(error);
        return 'unknown';
    }

    for (const source of sources) {
        if (url.indexOf(source.domain)!=-1) {
            return source.full_name;
        }
    }

    return url;

}