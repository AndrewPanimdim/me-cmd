
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, '.', '')

    return {
        base: env.BASE_PATH || '/',

        build: {
            outDir: 'dist',
            emptyOutDir: true,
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
