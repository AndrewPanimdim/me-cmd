
import { defineConfig } from 'vite'

export default defineConfig({
    base: '/me-cmd/',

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
})
