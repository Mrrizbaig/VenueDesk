import axios from "axios";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL,
    headers: {
        "Content-Type": "application/json",
    },
});

api.interceptors.request.use(
    (config) => {

        const auth = localStorage.getItem("auth");

        if (auth) {
            const authData = JSON.parse(auth);

            if (authData.token) {
                config.headers.Authorization =
                    `Bearer ${authData.token}`;
            }
        }

        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

export default api;