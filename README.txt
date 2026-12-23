CARDSCAN V1 - DEPLOYMENT
1. Extract this ZIP on a computer. Keep the index.html, manifest.webmanifest, sw.js and ocr folder together.
2. Sign in to github.com, create a PUBLIC repository named cardscan-private (do not upload any visiting cards).
3. In the repository, use Add file > Upload files. Upload index.html, manifest.webmanifest, sw.js and the ENTIRE ocr folder with its subfolders. If the browser does not support folder upload, use GitHub's web editor or another folder-capable upload method. Preserve paths exactly.
4. Open Settings > Pages > Build and deployment > Deploy from a branch. Select main and /(root), then Save.
5. Wait for publication, then open https://YOUR-USERNAME.github.io/cardscan-private/ on your phone.
6. Android Chrome: menu > Add to Home screen (or Install app). iPhone Safari: Share > Add to Home Screen.
7. Scan a card, review the fields, download VCF, open the file in Contacts and save. Delete VCF from Downloads/Files afterward.

PRIVACY: No analytics, remote OCR or server contact storage. All OCR assets are local to the hosted app. Photos and text exist temporarily in browser memory. Service worker caches ONLY the application files and OCR models, not card images or contacts. The exported VCF is a local file until deleted. Phone/Google/iCloud contacts are managed by your device settings. Hosting provider may log ordinary web requests (not card images or extracted contacts).

LIMITATIONS: English OCR only. Handwriting, logos, unusual layouts and low light can cause errors. No duplicate detection. Some mobile browsers require a manual step to open the downloaded VCF. Offline mode requires the app's first complete load while online. App has not been tested on physical Android/iPhone devices.
