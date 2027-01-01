import { createClient } from '@/lib/supabase/server';
import Link from 'next/link';
import { format, formatDistanceToNow } from 'date-fns';
import { ModerateForm } from '@/components/moderate-form';
import { getCollisionPedestrians } from '@/lib/models/pedestrians';
import AddCollisionForm from '@/components/add-collision-form';
import { type PedestrianRecord } from "@/lib/types/pedestrians";

export default async function ModerationPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string, status?: string }>;
}) {
  const resolvedParams = await searchParams;
  const currentPage = Number(resolvedParams.page) || 1;
  const currentStatus = resolvedParams.status || "draft";
  const itemsPerPage = 10;
  const from = (currentPage - 1) * itemsPerPage;
  const to = from + itemsPerPage - 1;
  const supabase = await createClient();

  // get page of collision records with requested status
  const { data: collisions, count, error } = await supabase
    .from('collisions')
    .select('*', { count: 'exact' })
    .eq('status', currentStatus)
    .order('created_at', { ascending: false })
    .range(from, to);
  
  if (error) {
    return  <div>Error loading items.</div>
  }

  const totalPages = count ? Math.ceil(count / itemsPerPage) : 1;

  // get all pedestrian records for those collisions
  const collisionIds:string[] = collisions.map((collision) => collision.id);
  const pedestrianRows = await getCollisionPedestrians(collisionIds);

  // group pedestrian records by collision
  const pedestriansByCollision = new Map<string, PedestrianRecord[]>();

  for (const p of pedestrianRows ?? []) {
    const pedestrian: PedestrianRecord = {
      id: p.id,
      collision_id: p.collision_id,
      outcome: p.outcome as "injured" | "fatal",
      age: p.age || "unknown",
      gender:
        p.gender === "female" || p.gender === "male"
          ? p.gender
          : "unknown",
    };

    const existing = pedestriansByCollision.get(p.collision_id) ?? [];

    existing.push(pedestrian);

    pedestriansByCollision.set(p.collision_id, existing);

  }

  return (
   <>
    <div className="sticky top-0 z-50">
      <nav className="w-full mb-0 py-2 px-6 bg-black">
          <Link href="/" className="w-1/2 font-heading font-bold text-white">Pedestrians.ca Moderation Tools</Link>
      </nav>
      <div className="block relative">
        <ul className="flex gap-1 w-auto h-auto py-2 px-6 bg-slate-200 border-b border-slate-600 shadow-md">
                <li className={`inline-block font-heading uppercase text-sky-700 p-0 rounded-sm ${currentStatus === 'draft' ? 'bg-black text-white cursor-default pointer-events-none text-white' : 'hover:!underline'}`}><Link href="/moderation?status=draft" className="block w-full h-full px-3 py-1 cursor-pointer">Draft</Link></li>
                <li className={`inline-block font-heading uppercase text-sky-700 p-0 rounded-sm ${currentStatus === 'approved' ? 'bg-black text-white cursor-default pointer-events-none text-white' : 'hover:!underline'}`}><Link href="/moderation?status=approved" className="block w-full h-full px-3 py-1 cursor-pointer">Approved</Link></li>
                <li className={`inline-block font-heading uppercase text-sky-700 p-0 rounded-sm ${currentStatus === 'hidden' ? 'bg-black text-white cursor-default pointer-events-none text-white' : 'hover:!underline'}`}><Link href="/moderation?status=hidden" className="block w-full h-full px-3 py-1 cursor-pointer">Hidden</Link></li>
        </ul>
        <AddCollisionForm />
      </div>
    </div>
    <div className="bg-slate-500 m-0 p-4">
      
      {/* Render Data */}
        <ul className="w-full min-h-[70vh]">
          {collisions?.map((collision) => (
            <li key={collision.id} className="block relative bg-white rounded-lg mb-4 p-5">
              <p className="text-lg m-0 p-0">
                <span>{currentStatus.toUpperCase()} | Record created {format(collision.created_at, 'MMMM d, yyyy h:mm:ss a')} <i>({formatDistanceToNow(collision.created_at, { addSuffix: true })})</i></span>
              </p>
              <hr className="mt-4 mb-2" />
              <div className="w-full">
                  <ModerateForm
                    key={collision.id}
                    row={collision}
                    existingPedestrians={
                      pedestriansByCollision.get(collision.id) ?? []
                    }
                  />
              </div>                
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
              href={`/moderation?status=${currentStatus}&page=${currentPage - 1}`}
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
              href={`/moderation?status=${currentStatus}&page=${currentPage + 1}`}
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
   </>
  );
}
