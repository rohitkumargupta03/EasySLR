import Link from "next/link";

export function Footer() {
  return (
    <footer className="w-full border-t border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-950 transition-colors duration-300">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center space-x-2">
          <div className="w-6 h-6 rounded bg-blue-600 flex items-center justify-center">
            <span className="text-white font-bold text-xs">E</span>
          </div>
          <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">
            EasySLR
          </span>
        </div>
        <p className="text-xs text-gray-500 dark:text-gray-400">
          &copy; {new Date().getFullYear()} EasySLR. All rights reserved.
        </p>
        <div className="flex space-x-4 text-sm text-gray-500 dark:text-gray-400">
          <Link href="#" className="hover:text-gray-900 dark:hover:text-gray-100 transition-colors">
            Terms
          </Link>
          <Link href="#" className="hover:text-gray-900 dark:hover:text-gray-100 transition-colors">
            Privacy
          </Link>
        </div>
      </div>
    </footer>
  );
}
