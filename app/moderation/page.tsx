import { createClient } from '@/lib/supabase/server';
import Link from 'next/link';
import { format, formatDistanceToNow } from 'date-fns';
import { ModerateForm } from '@/components/moderate-form';

export default async function ModerationPage({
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
    <div className="bg-slate-500 m-0 p-4">
      <h1 className="text-2xl font-bold text-white my-4">Moderate Collisions</h1>

      {/* Render Data */}
        <ul className="w-full min-h-[70vh]">
          {collisions?.map((collision) => (
            <li key={collision.id} className="bg-white rounded-lg mb-4 p-5">
              <h4 className="text-xl font-bold m-0 mt-2 mb-1 p-0"><a href={collision.url} target="_blank">{collision.title} ⇗</a></h4>
              <p className="text-md m-0 p-0">{format(collision.created_at, 'MMMM d, yyyy h:mm:ss a')} <i>({formatDistanceToNow(collision.created_at, { addSuffix: true })})</i></p>
              <hr className="mt-4 mb-2" />
              <ModerateForm articleId={collision.id} articleUrl={collision.url} />
            </li>
          ))}
          {!collisions.length && 
          <li className="bg-white rounded-lg mb-4 p-5 text-lg">
            <p>There are currently no records in the moderation queue.</p>
          </li>
          }
        </ul>

      {/* Pagination Controls */}
      <div className="flex items-center justify-between mt-4 min-h-[5vw]">
        <span className="text-md text-white">
          Page {currentPage} of {totalPages} ({count} total entries)
        </span>
        
        <div className="flex gap-2">
          {currentPage > 1 ? (
            <Link
              href={`/moderation?page=${currentPage - 1}`}
              className="px-3 py-1 border rounded bg-white hover:bg-zinc-100 text-md"
            >
              Previous
            </Link>
          ) : (
            <span className="px-3 py-1 border rounded bg-white opacity-50 text-md cursor-not-allowed">
              Previous
            </span>
          )}

          {currentPage < totalPages ? (
            <Link
              href={`/moderation?page=${currentPage + 1}`}
              className="px-3 py-1 border rounded bg-white hover:bg-zinc-100 text-md"
            >
              Next
            </Link>
          ) : (
            <span className="px-3 py-1 border rounded bg-white opacity-50 text-md cursor-not-allowed">
              Next
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
