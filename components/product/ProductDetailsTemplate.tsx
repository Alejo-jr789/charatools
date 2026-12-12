'use client'

/**
 * @file components/product/ProductDetailsTemplate.tsx
 * @description Plantilla de detalle de producto.
 *
 * Convertido a Client Component para gestionar el estado de la variante
 * seleccionada (selectedVariant) que se comparte entre ProductVariantSelector
 * y AddToQuoteButton.
 *
 * Arquitectura:
 *   - El Server Component padre (app/producto/[slug]/page.tsx) sigue siendo
 *     Server Component puro y pasa el producto como prop serializada.
 *   - La interactividad (selección de variante, cotización) ocurre aquí.
 */

import React from 'react'
import Link from 'next/link'
import {
  Tag,
  Zap,
  Weight,
  Wifi,
  Package,
  CheckCircle2,
  AlertTriangle,
  Flame,
  ArrowLeft,
  ZoomIn,
  ZoomOut,
} from 'lucide-react'
import Image from 'next/image'
import type { CatalogProduct, StockStatus } from '@/lib/catalog.types'
import AddToQuoteButton from '@/components/catalog/AddToQuoteButton'
import { RelatedProductsCarousel } from '@/components/catalog/RelatedProductsCarousel'
import { DiscoverMoreCategories } from '@/components/catalog/DiscoverMoreCategories'
import { ProductVariantSelector } from '@/components/product/ProductVariantSelector'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog'

const STATUS_CONFIG: Record<
  StockStatus,
  { label: string; color: string; icon: React.ElementType }
> = {
  available: { label: 'Disponible', color: 'text-green-700 bg-green-50 border-green-200', icon: CheckCircle2 },
  'high-demand': { label: 'Alta Rotación', color: 'text-yellow-700 bg-yellow-50 border-yellow-200', icon: Flame },
  'new-batch': { label: 'Nuevo Lote', color: 'text-blue-700 bg-blue-50 border-blue-200', icon: Package },
  'out-of-stock': { label: 'Sin Stock', color: 'text-red-700 bg-red-50 border-red-200', icon: AlertTriangle },
}

function SpecTable({ product }: { product: CatalogProduct }) {
  const specs: { icon: React.ElementType; label: string; value: string }[] = []

  if (product.brand) specs.push({ icon: Tag, label: 'Marca', value: product.brand })
  if (product.unit) specs.push({ icon: Package, label: 'Unidad de venta', value: product.unit })
  if (product.powerWatts) specs.push({ icon: Zap, label: 'Potencia', value: `${product.powerWatts} W` })
  if (product.voltageVolts) specs.push({ icon: Wifi, label: 'Voltaje', value: `${product.voltageVolts} V` })
  if (product.weightKg) specs.push({ icon: Weight, label: 'Peso', value: `${product.weightKg} kg` })

  if (specs.length === 0) return null

  return (
    <div>
      <h2 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-3">
        Especificaciones Técnicas
      </h2>
      <dl className="divide-y divide-gray-100 border border-gray-100 rounded-xl overflow-hidden">
        {specs.map(({ icon: Icon, label, value }) => (
          <div key={label} className="flex items-center justify-between px-4 py-3 bg-white hover:bg-gray-50 transition-colors">
            <dt className="flex items-center gap-2 text-xs text-gray-500">
              <Icon className="w-3.5 h-3.5 text-gray-400" aria-hidden="true" />
              {label}
            </dt>
            <dd className="text-xs font-bold text-gray-900 text-right">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

interface ProductDetailsTemplateProps {
  product: CatalogProduct
  isModal?: boolean
  relatedProducts?: CatalogProduct[]
}

export function ProductDetailsTemplate({
  product,
  isModal = false,
  relatedProducts,
}: ProductDetailsTemplateProps) {
  const status = STATUS_CONFIG[product.status]
  const StatusIcon = status.icon
  const isOutOfStock = product.status === 'out-of-stock'

  // Estado de variante seleccionada — compartido con AddToQuoteButton
  const [selectedVariant, setSelectedVariant] = React.useState<string | null>(null)
  const [isLightboxOpen, setIsLightboxOpen] = React.useState(false)
  const [isZoomed, setIsZoomed] = React.useState(false)

  const galleryImages = React.useMemo(() => {
    const imgs = [product.image, ...(product.gallery ?? [])].filter(Boolean)
    return Array.from(new Set(imgs))
  }, [product.image, product.gallery])

  const [activeImage, setActiveImage] = React.useState(product.image)

  React.useEffect(() => {
    setActiveImage(product.image)
  }, [product.image])

  const hasVariants = product.variants && product.variants.length > 0

  return (
    <div className={isModal ? 'pb-8' : 'max-w-6xl mx-auto px-4 md:px-8 py-8 md:py-12'}>
      {/* Botón volver (mobile) */}
      {!isModal && (
        <Link
          href={`/catalogo/${product.category}`}
          className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-900 transition-colors mb-6 md:hidden"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Volver al catálogo
        </Link>
      )}

      {/* ── Split 2 columnas Desktop ────────────────────────────────────── */}
      <div className={`grid grid-cols-1 ${isModal ? 'md:grid-cols-2' : 'lg:grid-cols-2'} gap-8 lg:gap-12 items-start ${isModal ? 'p-6 md:p-8' : ''}`}>

        {/* ── Columna Izquierda: Imagen ─────────────────────────────────── */}
        <div className="space-y-3 md:sticky md:top-4">
          <div className="relative aspect-square bg-white rounded-2xl overflow-hidden border border-gray-200 shadow-sm group">
            <button
              type="button"
              onClick={() => {
                setIsZoomed(false)
                setIsLightboxOpen(true)
              }}
              aria-label={`Ampliar imagen de ${product.name}`}
              className="relative w-full h-full block cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400"
            >
              <Image
                src={activeImage}
                alt={`Foto de ${product.name} — CharaTools`}
                fill
                className="object-contain p-6 transition-transform duration-300 group-hover:scale-105"
                sizes="(max-width: 1024px) 100vw, 50vw"
                priority
              />
              {/* Indicador visual de ampliación */}
              <span
                aria-hidden="true"
                className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-white/90 backdrop-blur-sm border border-gray-200 text-[11px] font-bold text-gray-700 shadow-sm group-hover:bg-yellow-400 group-hover:text-black group-hover:border-yellow-500 transition-colors"
              >
                <ZoomIn className="w-3.5 h-3.5" />
                <span>Ampliar</span>
              </span>
            </button>
            {/* Badge de estado flotante */}
            <div className="absolute top-4 left-4 pointer-events-none">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border ${status.color}`}
              >
                <StatusIcon className="w-3.5 h-3.5" aria-hidden="true" />
                {status.label}
              </span>
            </div>
          </div>

          {/* Miniaturas si existen múltiples fotos */}
          {galleryImages.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1" role="list" aria-label="Galería de imágenes del producto">
              {galleryImages.map((imgUrl, idx) => {
                const isSelected = activeImage === imgUrl
                return (
                  <button
                    key={imgUrl}
                    type="button"
                    onClick={() => setActiveImage(imgUrl)}
                    aria-label={`Ver imagen ${idx + 1} de ${product.name}`}
                    aria-pressed={isSelected}
                    className={`relative w-16 h-16 shrink-0 rounded-xl overflow-hidden border-2 bg-white transition-all ${
                      isSelected ? 'border-yellow-400 ring-2 ring-yellow-200' : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <Image
                      src={imgUrl}
                      alt=""
                      fill
                      className="object-contain p-1.5"
                      sizes="64px"
                    />
                  </button>
                )
              })}
            </div>
          )}

          {/* Tags del producto (navegables al buscador del catálogo) */}
          {product.tags && product.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5" aria-label="Etiquetas del producto">
              {product.tags.map((tag) => (
                <Link
                  key={tag}
                  href={`/catalogo?q=${encodeURIComponent(tag)}`}
                  className="inline-block bg-gray-100 hover:bg-yellow-100 text-gray-600 hover:text-yellow-900 text-[10px] font-medium px-2.5 py-1 rounded-full transition-colors"
                >
                  {tag}
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* ── Columna Derecha: Detalles ─────────────────────────────────── */}
        <div className="space-y-6">
          {/* Categoría + Marca */}
          <div className="flex items-center gap-2 flex-wrap">
            <Link
              href={`/catalogo/${product.category}`}
              className="text-xs font-bold text-gray-400 uppercase tracking-widest hover:text-yellow-500 transition-colors"
            >
              {product.categoryLabel}
            </Link>
            <span className="text-gray-300" aria-hidden="true">·</span>
            <span className="text-xs font-bold text-gray-500">{product.brand}</span>
          </div>

          {/* H1 — seo-structure-architect: única H1, keyword principal */}
          <h1 className="text-2xl md:text-3xl font-black text-gray-900 leading-tight">
            {product.name}
          </h1>

          {/* Descripción corta */}
          <p className="text-base text-gray-600 leading-relaxed">
            {product.shortDescription}
          </p>

          {/* ── Selector de Variantes (medidas, diámetros, calibres) ────── */}
          {hasVariants && (
            <ProductVariantSelector
              variants={product.variants!}
              variantLabel={product.variantLabel}
              selectedVariant={selectedVariant}
              onSelect={(val) => setSelectedVariant(val || null)}
            />
          )}

          {/* Descripción larga */}
          {product.description && (
            <div>
              <h2 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-2">
                Descripción
              </h2>
              <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-line">
                {product.description}
              </p>
            </div>
          )}

          {/* Especificaciones técnicas */}
          <SpecTable product={product} />

          {/* ── Disponibilidad + CTA ─────────────────────────────────────── */}
          <div className="space-y-3 pt-2">
            <div>
              <h2 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-2">
                Disponibilidad
              </h2>
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-bold border ${status.color}`}
                >
                  <StatusIcon className="w-4 h-4" aria-hidden="true" />
                  {status.label}
                </span>
                {!isOutOfStock && (
                  <span className="text-xs text-gray-500">
                    Confirmación inmediata al enviar tu cotización
                  </span>
                )}
              </div>
            </div>

            {/* ── Botón de Cotización (Client Island) ───────────────────── */}
            <AddToQuoteButton product={product} selectedVariant={selectedVariant ?? undefined} />
          </div>
        </div>
      </div>

      {/* ── Productos Relacionados & Cross-Selling ─────────────────────── */}
      <div className={isModal ? 'px-6 md:px-8' : ''}>
        <RelatedProductsCarousel
          currentProductId={product.id}
          currentProductSlug={product.slug}
          category={product.category}
          subcategory={product.subcategory}
          products={relatedProducts}
        />
      </div>

      {/* ── Anti-Dead-End UX: Explorar más categorías ──────────────────── */}
      <DiscoverMoreCategories categorySlug={product.category} isCompact={isModal} />

      {/* ── Lightbox de Imagen Ampliada ────────────────────────────────── */}
      <Dialog
        open={isLightboxOpen}
        onOpenChange={(open) => {
          setIsLightboxOpen(open)
          if (!open) setIsZoomed(false)
        }}
      >
        <DialogContent
          overlayClassName="z-[70] bg-black/85 backdrop-blur-sm"
          className="z-[70] max-w-4xl w-[calc(100%-1.5rem)] p-3 sm:p-5 bg-white border-gray-200 rounded-2xl overflow-hidden"
        >
          <DialogTitle className="text-sm sm:text-base font-bold text-gray-900 pr-8 truncate">
            {product.name}
          </DialogTitle>
          <DialogDescription className="sr-only">
            Vista ampliada de la imagen de {product.name}. Toca la imagen para acercar o alejar.
          </DialogDescription>

          <div className="relative w-full h-[65vh] sm:h-[72vh] bg-gray-50 rounded-xl overflow-auto flex items-center justify-center border border-gray-100">
            <button
              type="button"
              onClick={() => setIsZoomed((prev) => !prev)}
              aria-label={isZoomed ? 'Alejar imagen' : 'Acercar imagen'}
              className={`relative flex items-center justify-center transition-transform duration-200 focus:outline-none ${
                isZoomed ? 'cursor-zoom-out scale-150 sm:scale-175' : 'cursor-zoom-in w-full h-full'
              }`}
            >
              <img
                src={activeImage}
                alt={`Vista ampliada de ${product.name}`}
                className="max-h-[60vh] sm:max-h-[68vh] w-auto object-contain p-4 select-none"
              />
            </button>

            <button
              type="button"
              onClick={() => setIsZoomed((prev) => !prev)}
              className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gray-900/85 text-white text-xs font-semibold hover:bg-gray-900 transition-colors shadow-md"
            >
              {isZoomed ? (
                <>
                  <ZoomOut className="w-3.5 h-3.5" aria-hidden="true" />
                  Alejar
                </>
              ) : (
                <>
                  <ZoomIn className="w-3.5 h-3.5" aria-hidden="true" />
                  Acercar
                </>
              )}
            </button>
          </div>
        </DialogContent>
      </Dialog>

    </div>
  )
}
