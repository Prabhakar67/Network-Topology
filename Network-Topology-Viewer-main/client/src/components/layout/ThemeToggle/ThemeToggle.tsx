import { useTheme } from "../../../contexts/ThemeContext";

const ThemeToggle = () => {
    const { theme, toggleTheme } = useTheme();

    return (
        <button
            onClick={toggleTheme}
            className="rounded border border-gray-300 dark:border-gray-600 bg-gray-200 dark:bg-gray-700 px-3 py-1.5 text-sm font-medium text-gray-800 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-600"
        >
            {theme === "dark" ? "🌙 Dark" : "☀️ Light"}
        </button>
    );
};

export default ThemeToggle;
