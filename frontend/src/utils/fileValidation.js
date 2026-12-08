const extensions = new Set(['pdf','doc','docx','xls','xlsx','ppt','pptx','txt','png','jpg','jpeg']);
export const maxFileBytes = 25 * 1024 * 1024;
export function validateFile(file) {
  if (!file) return 'Select a file first.';
  if (!file.size) return 'The file is empty.';
  if (file.size > maxFileBytes) return 'Files must be 25 MB or smaller.';
  const extension = file.name.split('.').pop().toLowerCase();
  if (!extensions.has(extension)) return 'This file format is not supported.';
  return '';
}
