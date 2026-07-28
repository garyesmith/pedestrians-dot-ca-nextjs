import Link from 'next/link';

const year = new Date().getFullYear();

export default function PageFooter() {
    return (
        <footer className="w-full bg-gray-100 flex items-center justify-center border-t mx-auto text-center text-base md:text-sm gap-8 py-16">
          <p>
            <span>&copy; {year} by <Link className="font-bold hover:!underline" href="https://www.garysmith.ca" target="_blank">Gary Smith</Link></span>
            <br className="block md:hidden my-2" />
            <span className="hidden md:inline">&nbsp;&bull;&nbsp;</span>
            <a
              href="./privacy-policy"
              className="font-bold hover:!underline"
              rel="noreferrer"
            >
              Privacy Policy
            </a>
            <br className="block md:hidden my-2" />
            <span className="hidden md:inline">&nbsp;&bull;&nbsp;</span>
            <a
              href="./terms-of-use"
              className="font-bold hover:!underline"
              rel="noreferrer"
            >
              Terms of Use
            </a>
          </p>
        </footer>
    );
}