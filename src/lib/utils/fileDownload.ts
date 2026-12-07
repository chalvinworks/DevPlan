export function triggerBlobFileDownload(fileBlob: Blob, fileName: string): void {
  const objectUrl = URL.createObjectURL(fileBlob);

  const downloadLink = document.createElement('a');
  downloadLink.href = objectUrl;
  downloadLink.download = fileName;
  document.body.appendChild(downloadLink);
  downloadLink.click();
  downloadLink.remove();

  URL.revokeObjectURL(objectUrl);
}

export function triggerTextFileDownload(
  content: string,
  fileName: string,
  mimeType = 'application/json;charset=utf-8'
): void {
  const fileBlob = new Blob([content], { type: mimeType });
  triggerBlobFileDownload(fileBlob, fileName);
}
