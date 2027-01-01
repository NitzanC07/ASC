export function resizeImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) { reject(new Error('יש לבחור תמונה תקינה')); return; }
    if (file.size > 10 * 1024 * 1024) { reject(new Error('גודל התמונה גדול מ-10MB')); return; }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('קריאת התמונה נכשלה'));
    reader.onload = () => {
      const image = new Image();
      image.onerror = () => reject(new Error('פענוח התמונה נכשל'));
      image.onload = () => {
        const scale = Math.min(1, 500 / Math.max(image.width, image.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(image.width * scale));
        canvas.height = Math.max(1, Math.round(image.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) { reject(new Error('לא ניתן לעבד את התמונה')); return; }
        ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      image.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
