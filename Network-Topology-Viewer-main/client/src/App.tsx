import { Toaster } from "react-hot-toast";
import { ErrorBoundary } from "./components/ErrorBoundary";
import Header from "./components/layout/Header/Header";
import HomePage from "./components/layout/Homepage/Homepage";

function App() {
    return (
        <ErrorBoundary>
            <Toaster position="top-right" toastOptions={{ duration: 3000 }} />
            <Header />
            <HomePage />
        </ErrorBoundary>
    );
}

export default App;
