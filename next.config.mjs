import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: false,
  },
  images: {
    unoptimized: true,
  },
  async redirects() {
    return [
      {
        source: '/\\$',
        destination: '/',
        permanent: true,
      },
      {
        source: '/catalogo/herramientas-en-general',
        destination: '/catalogo/herramientas-electricas',
        permanent: true,
      },
    ]
  },
  // Configuración de Turbopack para silenciar advertencias de monorepo
  turbopack: {
    root: path.resolve(__dirname, '..'),
  },
  webpack: (config) => {
    config.experiments = {
      ...config.experiments,
      asyncWebAssembly: true,
      layers: true,
    }
    return config
  },
}

export default nextConfig
