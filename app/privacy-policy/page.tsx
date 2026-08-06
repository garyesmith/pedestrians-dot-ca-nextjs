import Link from 'next/link';

export const metadata = {
  title: "Pedestrians.ca | Privacy Policy",
  description:
    "Privacy Policy for the Ontario Pedestrian Collision tracker website.",
}

export default async function PrivacyPolicyPage() {
    
    return (
        <div className="max-w-[768px]">
            <h1 className="font-heading font-semibold text-2xl md:text-3xl mt-0 mb-4">Privacy Policy</h1>
            <h3 className="my-6 text-lg font-semibold italic">Last Updated: July 1, 2026</h3>
            <p className="my-6 text-lg">This Privacy Policy applies to the <b>Ontario Pedestrian Collision Tracker</b> website ("the Site") hosted at <Link href="https://www.pedestrians.ca" className="hover:underline whitespace-nowrap">https://www.pedestrians.ca</Link >. This text describes our policies regarding the collection, use, and disclosure of information we receive from users of the Site.</p>
            <p className="my-6 text-lg">We are committed to protecting your privacy in compliance with Canada's Personal Information Protection and Electronic Documents Act (PIPEDA).</p>
            <ol>
                <li className="my-6 text-lg"><b>1. Information Collection and Use</b><br />While using our Site, we do not ask you to provide us with any personally identifiable information that can be used to contact or identify you. To monitor the usage of our website and help improve user experience, we may analyze anonymous web traffic data through the <Link href="https://vercel.com/docs/analytics/privacy-policy" target="_blank" className="hover:underline">Vercel Web Analytics</Link > service.</li>
                <li className="my-6 text-lg"><b>2. Data Storage and Security</b><br />The security of data is important to us. We use commercially acceptable security practices to protect information from unauthorized access, loss, or theft. However, no method of data transmission or storage on the Internet is 100% secure, and we cannot guarantee its absolute security.</li>
                <li className="my-6 text-lg"><b>3. Disclosure to Third Parties</b><br />We do not sell, rent, or trade your information to third parties.</li>
            </ol>
        </div>
    );
}