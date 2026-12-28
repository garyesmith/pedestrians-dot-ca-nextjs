import Link from 'next/link';
import Image from 'next/image'

const year = new Date().getFullYear();

export default function PageFooter() {
    return (
      <>
        <hr className="w-full border-t border-gray-200" />
        <footer className="w-full max-w-[640px] mx-auto pt-3 pb-10 px-2">
          <div
            className="
              flex flex-col sm:flex-row
              items-center
              justify-center sm:justify-between
              gap-1 sm:gap-4
              text-center
              text-sm sm:text-base
            "
          >
            <span className="whitespace-nowrap py-2">
              &copy; {year} by Gary Smith
            </span>

            <a
              href="./privacy-policy"
              className="whitespace-nowrap text-sky-700 hover:underline py-2"
              rel="noreferrer"
            >
              Privacy Policy
            </a>

            <a
              href="./terms-of-use"
              className="whitespace-nowrap text-sky-700 hover:underline py-2"
              rel="noreferrer"
            >
              Terms of Use
            </a>

            <a
              href="https://github.com/garyesmith/pedestrians-dot-ca-nextjs"
              className="whitespace-nowrap text-sky-700 hover:underline py-2"
              rel="noreferrer"
              target="_blank"
            >
              GitHub
            </a>

            <a
              href="https://bsky.app/profile/pedestrians.ca"
              target="_blank"
              rel="noreferrer"
              className="p-2"
              aria-label="Follow Pedestrians.ca on Bluesky"
            >
              <Image
                src="/icon-bluesky.webp"
                width={32}
                height={32}
                alt=""
                className="h-auto w-[20px]"
              />
            </a>
          </div>
        </footer>
      </>
    );
}