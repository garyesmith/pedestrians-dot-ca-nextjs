import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const ITEMS_PER_PAGE = 10;

export async function GET(request: NextRequest) {
  const supabase = await createClient();

  const page = Number(
    request.nextUrl.searchParams.get("page") || "1"
  );

  const from = (page - 1) * ITEMS_PER_PAGE;
  const to = from + ITEMS_PER_PAGE;

  // Fetch one extra item so we know whether another page exists
  const { data, error } = await supabase
    .from("collisions")
    .select("id, title, url, collision_date, image_url")
    .eq("status", "approved")
    .eq("category", "news")
    .order("collision_date", { ascending: false })
    .order("id", { ascending: false })
    .range(from, to);

  if (error) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }

  const hasMore = data.length > ITEMS_PER_PAGE;

  return NextResponse.json({
    articles: data.slice(0, ITEMS_PER_PAGE),
    hasMore,
  });
}