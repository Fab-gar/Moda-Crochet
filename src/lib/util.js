export function slugify(name) {
  return String(name)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

const PHOTO_MIN_SIDE = 500
const PHOTO_MAX_SIDE = 1400

export function resizeJpeg(file, maxSide = PHOTO_MAX_SIDE, quality = 0.8) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      URL.revokeObjectURL(url)
      const w0 = img.naturalWidth
      const h0 = img.naturalHeight
      if (!w0 || !h0) {
        reject(new Error('No se pudo leer la imagen.'))
        return
      }
      if (Math.min(w0, h0) < PHOTO_MIN_SIDE) {
        reject(
          new Error(
            `La imagen es muy chica (${w0}×${h0} px): subí una foto de al menos ${PHOTO_MIN_SIDE} px del lado más corto.`,
          ),
        )
        return
      }
      const scale = Math.min(1, maxSide / w0, maxSide / h0)
      const w = Math.round(w0 * scale)
      const h = Math.round(h0 * scale)
      const cv = document.createElement('canvas')
      cv.width = w
      cv.height = h
      cv.getContext('2d').drawImage(img, 0, 0, w, h)
      resolve(cv.toDataURL('image/jpeg', quality))
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('No se pudo leer la imagen.'))
    }
    img.src = url
  })
}
