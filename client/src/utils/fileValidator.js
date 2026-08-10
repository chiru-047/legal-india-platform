export const fileValidator = (file, maxSizeMB = 5, allowedTypes = ['application/pdf', 'image/jpeg', 'image/png']) => {
  if (!file) return 'No file selected.';
  
  if (!allowedTypes.includes(file.type)) {
    return 'Invalid file type.';
  }

  const sizeInMB = file.size / (1024 * 1024);
  if (sizeInMB > maxSizeMB) {
    return `File size exceeds ${maxSizeMB}MB limit.`;
  }

  return null; // Valid
};
