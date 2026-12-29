// Resize a local image before storing its data URL in the prototype's
// localStorage state. This keeps uploads reasonably small without a backend.
export function imageFileToDataUrl(file, maxSize = 1200) {
  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error('No file'))
      return
    }
    const reader = new FileReader()
    reader.onerror = () => reject(reader.error || new Error('Could not read file'))
    reader.onload = () => {
      const image = new Image()
      image.onerror = () => reject(new Error('Could not decode image'))
      image.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(image.width, image.height))
        const canvas = document.createElement('canvas')
        canvas.width = Math.max(1, Math.round(image.width * scale))
        canvas.height = Math.max(1, Math.round(image.height * scale))
        const context = canvas.getContext('2d')
        context.fillStyle = '#ffffff'
        context.fillRect(0, 0, canvas.width, canvas.height)
        context.drawImage(image, 0, 0, canvas.width, canvas.height)
        resolve(canvas.toDataURL('image/jpeg', 0.82))
      }
      image.src = reader.result
    }
    reader.readAsDataURL(file)
  })
}
