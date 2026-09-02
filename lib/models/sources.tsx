
import { createClient } from "@/lib/supabase/server";
import { SourceListProps } from "@/lib/types/sources";

export default async function getSources() {

    const supabase = await createClient();

    const { data, error: sourcesError } = await supabase
    .from("sources")
    .select("id, domain, full_name");

    if (sourcesError) {
        throw new Error(`Failed to fetch sources: ${sourcesError.message}`);
    }

    return data;

}