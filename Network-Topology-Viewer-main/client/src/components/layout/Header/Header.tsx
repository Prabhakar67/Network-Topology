import ThemeToggle from "../ThemeToggle/ThemeToggle";

interface Props {
    title?: string;
}

const Header = ({
    title = "Network Topology Viewer"
}: Props) => {
    return (
        <header className="flex h-14 w-full items-center justify-between border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 shadow-sm">
            <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-md bg-blue-600 text-sm font-bold text-white">
                    NT
                </div>
                <h1 className="font-semibold text-gray-800 dark:text-gray-100">
                    {title}
                </h1>
            </div>
            <ThemeToggle />
        </header>
    );
};

export default Header;
