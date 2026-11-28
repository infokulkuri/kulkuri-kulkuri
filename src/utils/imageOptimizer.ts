import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { storage } from '../firebase';

/**
 * Resizes and compresses an image file using an offscreen canvas so uploads
 * stay fast, mobile-friendly, and well within storage/document budgets.
 */
export async function compressImageFile(
  file: File,
  maxDimension = 480,
  targetQuality = 0.8
): Promise<{ blob: Blob; dataUrl: string }> {
  if (!file.type.startsWith('image/')) {
    throw new Error('অনুগ্রহ করে একটি বৈধ ছবি (JPG, PNG বা WebP) নির্বাচন করুন।');
  }

  const imageBitmap = await new Promise<HTMLImageElement>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('ছবিটি পড়া সম্ভব হয়নি।'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('ফাইলটি লোড করা যায়নি।'));
    reader.readAsDataURL(file);
  });

  const ratio = Math.min(1, maxDimension / Math.max(imageBitmap.width, imageBitmap.height));
  const width = Math.max(1, Math.round(imageBitmap.width * ratio));
  const height = Math.max(1, Math.round(imageBitmap.height * ratio));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('ছবি প্রসেসিং শুরু করা যায়নি।');
  }
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(imageBitmap, 0, 0, width, height);

  let quality = targetQuality;
  let dataUrl = canvas.toDataURL('image/jpeg', quality);

  // Ensure dataUrl fits comfortably under Firestore rule ceiling (~110KB)
  while (dataUrl.length > 105000 && quality > 0.35) {
    quality -= 0.1;
    dataUrl = canvas.toDataURL('image/jpeg', quality);
  }

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => {
        if (b) resolve(b);
        else reject(new Error('ছবি সংরক্ষণযোগ্য ফরম্যাটে রূপান্তর করা যায়নি।'));
      },
      'image/jpeg',
      quality
    );
  });

  return { blob, dataUrl };
}

/**
 * Optimizes an image and attempts Firebase Storage upload first.
 * Falls back cleanly to the compressed JPEG data URL if Storage rules
 * have not yet been configured on the bucket, ensuring uploads never block users.
 */
export async function uploadOptimizedImage(
  file: File,
  folder: 'members' | 'applications' | 'site',
  fileKey: string,
  maxDimension = 480
): Promise<string> {
  const { blob, dataUrl } = await compressImageFile(file, maxDimension, 0.8);

  try {
    const storageRef = ref(storage, `${folder}/${fileKey}_${Date.now()}.jpg`);
    const uploadPromise = uploadBytes(storageRef, blob, { contentType: 'image/jpeg' }).then(() =>
      getDownloadURL(storageRef)
    );
    const timeoutPromise = new Promise<string>((_, reject) =>
      setTimeout(() => reject(new Error('Storage upload timeout')), 6000)
    );
    return await Promise.race([uploadPromise, timeoutPromise]);
  } catch {
    return dataUrl;
  }
}
