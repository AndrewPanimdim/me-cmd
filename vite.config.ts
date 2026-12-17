
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, '.', '')

    return {
        // GitHub Pages overrides this with /me-cmd/.
        // Vercel uses the root path.
        base: env.BASE_PATH || '/',

        build: {
            rollupOptions: {
                input: {
                    main: 'index.html'
                },
            },
        },

        server: {
            proxy: {
                '/api': {
                    target: 'http://127.0.0.1:8000',
                    changeOrigin: true,
                },
            },
        },
    }
})
