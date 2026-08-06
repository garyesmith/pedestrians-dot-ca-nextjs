import Link from 'next/link';
import Image from 'next/image'

const year = new Date().getFullYear();

export default function PageFooter() {
    return (
      <>
        <hr className="w-full border-t border-gray-200" />
        <footer className="w-full max-w-[480px] pt-3 pb-10">
          <div
            className="
              mx-auto
              flex
              flex-col md:flex-row
              items-center
              justify-evenly
              gap-4 md:gap-2
              text-center
              text-lg md:text-base
            "
          >
            <span className="px-3">
              &copy; {year} by{" "}Gary Smith
            </span>

            <a
              href="./privacy-policy"
              className="text-sky-700 font-normal hover:underline px-3 py-2"
              rel="noreferrer"
            >
              Privacy Policy
            </a>

            <a
              href="./terms-of-use"
              className="text-sky-700 font-normal hover:underline px-3 py-2"
              rel="noreferrer"
            >
              Terms of Use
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
                className="h-auto md:w-[20px] md:mt-[2px]"
              />
            </a>
          </div>
        </footer>
      </>
    );
}