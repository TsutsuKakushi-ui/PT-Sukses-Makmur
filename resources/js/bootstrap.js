import axios from 'axios';
window.axios = axios;

window.axios.defaults.headers.common['X-Requested-With'] = 'XMLHttpRequest';

// Axios 1.x reads Laravel's XSRF-TOKEN cookie on same-origin requests and
// refreshes X-XSRF-TOKEN for each request. Keep the same-origin default so the
// token is not sent to other origins.
const sessionExpiredMessage = 'Sesi habis, silakan login ulang';

window.axios.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;
        const isSessionRequest = originalRequest?.url?.split('?')[0] === '/dsm-admin/session';

        if (error.response?.status !== 419 || !originalRequest || originalRequest._csrfRetry || isSessionRequest) {
            return Promise.reject(error);
        }

        originalRequest._csrfRetry = true;

        try {
            await window.axios.get('/dsm-admin/session', {
                headers: { Accept: 'application/json' },
            });

            originalRequest.headers?.delete?.('X-CSRF-TOKEN');
            originalRequest.headers?.delete?.('X-XSRF-TOKEN');

            return await window.axios(originalRequest);
        } catch (retryError) {
            const failure = retryError.response?.status === 401 || retryError.response?.status === 419
                ? retryError
                : error;

            if (failure.response) {
                const data = failure.response.data;
                failure.response.data = {
                    ...(data && typeof data === 'object' ? data : {}),
                    message: sessionExpiredMessage,
                };
            }
            failure.message = sessionExpiredMessage;
            failure.isSessionExpired = true;

            return Promise.reject(failure);
        }
    },
);
