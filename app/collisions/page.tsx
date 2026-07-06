import { createClient } from '@/lib/supabase/server';
import Link from 'next/link';
import { format, formatDistanceToNow } from 'date-fns';
import HideButton from '@/components/hide-button';
import { ModerateForm } from '@/components/moderate-form';

export default async function CollisionsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const resolvedParams = await searchParams;
  const currentPage = Number(resolvedParams.page) || 1;
  const itemsPerPage = 10;
  const from = (currentPage - 1) * itemsPerPage;
  const to = from + itemsPerPage - 1;
  const supabase = await createClient();
  const { data: collisions, count, error } = await supabase
    .from('collisions')
    .select('*', { count: 'exact' })
    .eq('status', 'draft')
    .order('created_at', { ascending: false })
    .range(from, to);
  if (error) {
    return  <div>Error loading items.</div>
  }

  const totalPages = count ? Math.ceil(count / itemsPerPage) : 1;

  return (
    <div className="flex flex-col gap-4 p-6">
      <h1 className="text-2xl font-bold">Moderate Collisions</h1>

      {/* Render Data */}
        <ul className="w-full">
          {collisions?.map((collision) => (
            <li key={collision.id} className="py-2 border-zinc-200 border-2 rounded mb-4 p-4">
              <b className="text-lg"><a href={collision.url} target="_blank">{collision.title}</a></b><br />
              {format(collision.created_at, 'MMMM dd, yyyy hh:mm:ss a')} ({formatDistanceToNow(collision.created_at, { addSuffix: true })})
              <div className="flex gap-4 pt-3 items-center">
                <div className="border-r-2 w-fit pr-4"><HideButton articleId={collision.id} /></div>
                <div className="w-fit"><ModerateForm articleId={collision.id} /></div>
              </div>
            </li>
          ))}
        </ul>

      {/* Pagination Controls */}
      <div className="flex items-center justify-between mt-4">
        <span className="text-sm text-zinc-600">
          Page {currentPage} of {totalPages} ({count} total entries)
        </span>
        
        <div className="flex gap-2">
          {currentPage > 1 ? (
            <Link
              href={`/collisions?page=${currentPage - 1}`}
              className="px-3 py-1 border rounded hover:bg-zinc-100 text-sm"
            >
              Previous
            </Link>
          ) : (
            <span className="px-3 py-1 border rounded opacity-50 text-sm cursor-not-allowed">
              Previous
            </span>
          )}

          {currentPage < totalPages ? (
            <Link
              href={`/collisions?page=${currentPage + 1}`}
              className="px-3 py-1 border rounded hover:bg-zinc-100 text-sm"
            >
              Next
            </Link>
          ) : (
            <span className="px-3 py-1 border rounded opacity-50 text-sm cursor-not-allowed">
              Next
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
