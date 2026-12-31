import { cn } from '@misoto22/folio'
import type { ProductId } from '@/content/theme-shop'

/** One object, in the light the page is in. Its shadow is part of the picture. */
export function ProductImage({ id, isSmall, className }: { id: ProductId; isSmall?: boolean; className?: string }) {
  const size = isSmall ? 160 : 960
  const src = (tone: string) => `/shop/${id}${tone}${isSmall ? '-small' : ''}.webp`
  return (
    <>
      <img src={src('')} alt="" width={size} height={size} className={cn('object-contain dark:hidden', className)} />
      <img src={src('-dark')} alt="" width={size} height={size} loading="lazy" className={cn('hidden object-contain dark:block', className)} />
    </>
  )
}
