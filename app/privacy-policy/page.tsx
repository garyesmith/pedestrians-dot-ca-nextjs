
import Link from 'next/link';

export default async function PrivacyPolicyPage() {
    
    return (
        <div className="max-w-[768px]">
            <h1 className="font-heading font-bold text-3xl my-6">Privacy Policy</h1>
            <h3 className="my-6 text-lg font-bold italic">Last Updated: July 1, 2026</h3>
            <p className="my-6 text-lg">This privacy policy applies to the <b>Ontario Pedestrian Collision Tracker</b> website hosted at <Link href="https://opct.torontowalks.ca" className="hover:underline whitespace-nowrap">https://opct.torontowalks.ca</Link >. This text describes our policies regarding the collection, use, and disclosure of information we receive from users of the Site.</p>
            <p className="my-6 text-lg">We are committed to protecting your privacy in compliance with Canada's Personal Information Protection and Electronic Documents Act (PIPEDA).</p>
            <ol>
                <li className="my-6 text-lg"><b>1. Information Collection and Use</b><br />While using our Site, we do not ask you to provide us with any personally identifiable information that can be used to contact or identify you. To monitor the usage of our website and help improve user experience, we may analyze anonymous web traffic data through the <Link href="https://vercel.com/docs/analytics/privacy-policy" target="_blank" className="hover:underline">Vercel Web Analytics</Link > service.</li>
                <li className="my-6 text-lg"><b>2. Data Storage and Security</b><br />The security of data is important to us. We use commercially acceptable security practices to protect information from unauthorized access, loss, or theft. However, no method of data transmission or storage on the Internet is 100% secure, and we cannot guarantee its absolute security.</li>
                <li className="my-6 text-lg"><b>3. Disclosure to Third Parties</b><br />We do not sell, rent, or trade your information to third parties.</li>
            </ol>
            <h1 id="terms-of-use" className="font-heading font-bold text-4xl mt-16 mb-6">Terms of Use</h1>
            <p className="my-6 text-lg">By accessing or continuing to use the Site, you agree to be bound by these Terms of Use.</p>
            <ol>
                <li className="my-6 text-lg"><b>1. No Warranty</b><br />The Site is provide on an As-Is Basis, without any guarantee or warranty. All content on the Site is provided for informational purposes only. The Site is not responsible for any content innacuracies, technical failures, system outages, or other errors that may occur, nor is the Site responsible for the content hosted on external servers, even when referenced directly by links.</li>
                <li className="my-6 text-lg"><b>2. No Liability</b><br />The Site is not responsible for any financial losses or other losses resulting from the usage of the Site, its services, its systems, or its content.</li>
                <li className="my-6 text-lg"><b>3. Endorsements and Affiliations</b><br />Links from the Site to third-party websites or servers do not imply any authorship, ownership, endorsement, affiliation, or other arrangement.</li>
            </ol>
        </div>
    );
}