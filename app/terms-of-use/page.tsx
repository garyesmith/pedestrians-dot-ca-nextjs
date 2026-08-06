import Link from 'next/link';

export const metadata = {
  title: "Pedestrians.ca | Terms of Use",
  description:
    "Terms of Use for the Ontario Pedestrian Collision tracker website.",
}


export default async function TermsOfUsePage() {
    
    return (
        <div className="max-w-[768px]">
            <h1 className="font-heading font-semibold text-2xl md:text-3xl mt-0 mb-4">Terms of Use</h1>
            <h3 className="my-6 text-lg font-semibold italic">Last Updated: July 1, 2026</h3>
            <p className="my-6 text-lg">This Terms of Use applies to the <b>Ontario Pedestrian Collision Tracker</b> website  ("the Site") hosted at <Link href="https://www.pedestrians.ca" className="hover:underline whitespace-nowrap">https://www.pedestrians.ca</Link >. By continuing to use the Site, you agree to be bound by these Terms of Use.</p>
            <ol>
                <li className="my-6 text-lg"><b>1. No Warranty</b><br />The Site is provide on an As-Is Basis, without any guarantee or warranty. All content on the Site is provided for informational purposes only. The Site is not responsible for any content innacuracies, technical failures, system outages, or other errors that may occur, nor is the Site responsible for the content hosted on external servers, even when referenced directly by links.</li>
                <li className="my-6 text-lg"><b>2. No Liability</b><br />The Site is not responsible for any financial losses or other losses resulting from the usage of the Site, its services, its systems, or its content.</li>
                <li className="my-6 text-lg"><b>3. Endorsements and Affiliations</b><br />Links from the Site to third-party websites or servers do not imply any authorship, ownership, endorsement, affiliation, or other arrangement.</li>
            </ol>
        </div>
    );
}