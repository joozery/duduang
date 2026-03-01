import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { nodePolyfills } from 'vite-plugin-node-polyfills'

// https://vite.dev/config/
export default defineConfig({
    plugins: [
        react(),
        nodePolyfills({
            // Enable polyfills for modules that simple-peer might need
            globals: {
                Buffer: true,
                global: true,
                process: true,
            },
        })
    ],
    server: {
        proxy: {
            '/api': {
                target: 'http://localhost:5008',
                changeOrigin: true,
            }
        }
    },
    preview: {
        allowedHosts: ['xn--24-3qi3ca8iof.com', 'www.xn--24-3qi3ca8iof.com'],
        host: '0.0.0.0',
        port: 3007
    },
    optimizeDeps: {
        include: ['simple-peer'],
        esbuildOptions: {
            target: 'es2020'
        }
    },
    build: {
        commonjsOptions: {
            transformMixedEsModules: true
        }
    }
})
