
import { createClient } from "@/lib/supabase/server";

export default async function CollisionsViewData() {
  const supabase = await createClient();
  
  // Fetch data from Supabase
  const { data: collisions, error } = await supabase.from("collisions").select("*").limit(10);

  if (error) throw new Error("Failed to fetch data");

  return (
    <ul>
      {collisions.map((collision) => (
        <li key={collision.id}>
            <a href={collision.url} target="_blank" rel="nofollow">{collision.title}</a>
        </li>
      ))}
    </ul>
  );
}
