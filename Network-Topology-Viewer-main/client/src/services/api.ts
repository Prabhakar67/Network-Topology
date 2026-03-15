import axios from "axios";
import { notify } from "../components/ui/Toast/toast";

const baseURL =
    typeof import.meta !== "undefined" && import.meta.env?.VITE_API_URL
        ? String(import.meta.env.VITE_API_URL).replace(/\/$/, "")
        : "http://localhost:5000";
export const api = axios.create({
    baseURL: baseURL.endsWith("/api") ? baseURL : `${baseURL}/api`,
});

api.interceptors.response.use(
    (res) => res,
    (err) => {
        const message =
            err.response?.data?.error ??
            err.response?.data?.message ??
            err.message ??
            "Request failed";
        notify.error(typeof message === "string" ? message : "Request failed");
        return Promise.reject(err);
    }
);
