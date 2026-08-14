const MAX_INPUT_BYTES = 20 * 1024 * 1024
const MAX_EDGE = 1200
const OUTPUT_QUALITY = 0.82

export class ImageProcessingError extends Error {}

function loadImage(blob: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob)
    const image = new Image()
    image.onload = () => {
      URL.revokeObjectURL(url)
      resolve(image)
    }
    image.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new ImageProcessingError('This image could not be read.'))
    }
    image.src = url
  })
}

export async function processImage(file: Blob): Promise<Blob> {
  if (!file.type.startsWith('image/')) {
    throw new ImageProcessingError('Please choose an image file.')
  }
  if (file.size > MAX_INPUT_BYTES) {
    throw new ImageProcessingError('Image is too large. Please choose one under 20 MB.')
  }

  const image = await loadImage(file)
  const scale = Math.min(1, MAX_EDGE / Math.max(image.naturalWidth, image.naturalHeight))
  const width = Math.max(1, Math.round(image.naturalWidth * scale))
  const height = Math.max(1, Math.round(image.naturalHeight * scale))
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')
  if (!context) throw new ImageProcessingError('Image processing is unavailable.')
  context.drawImage(image, 0, 0, width, height)

  const outputType = 'image/webp'
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) =>
        blob ? resolve(blob) : reject(new ImageProcessingError('Image could not be saved.')),
      outputType,
      OUTPUT_QUALITY,
    )
  })
}
