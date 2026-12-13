export function cvDownload(en: boolean) {
  // Keep the original URL for existing links to the English CV.
  return {
    href: en ? '/kacper-bernecki-cv.pdf' : '/kacper-bernecki-cv-pl.pdf',
    download: en ? 'Kacper-Bernecki-CV-EN.pdf' : 'Kacper-Bernecki-CV-PL.pdf',
    hrefLang: en ? 'en' : 'pl',
  }
}
