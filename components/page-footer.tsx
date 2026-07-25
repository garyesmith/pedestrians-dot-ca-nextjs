const year = new Date().getFullYear();

export default function PageFooter() {
    return (
        <footer className="w-full flex items-center justify-center border-t mx-auto text-center text-base md:text-sm gap-8 py-16">
          <p>
            &copy; {year} &nbsp;by Gary Smith
            <br className="block md:hidden my-2" />
            <span className="hidden md:inline">&nbsp;&bull;&nbsp;</span>
            <a
              href="./about"
              className="font-bold hover:underline"
              rel="noreferrer"
            >
              About
            </a>&nbsp;&bull;&nbsp;<a
              href="./privacy-policy"
              className="font-bold hover:underline"
              rel="noreferrer"
            >
              Privacy Policy
            </a>&nbsp;&bull;&nbsp;<a
              href="./privacy-policy#terms-of-use"
              className="font-bold hover:underline"
              rel="noreferrer"
            >
              Terms of Use
            </a>
          </p>
        </footer>
    );
}