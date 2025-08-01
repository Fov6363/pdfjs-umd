const https = require('https');
const fs = require('fs');
const path = require('path');

function downloadFile(url, outputPath) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(outputPath);
    
    https.get(url, (response) => {
      if (response.statusCode === 302 || response.statusCode === 301) {
        // Handle redirects
        return downloadFile(response.headers.location, outputPath)
          .then(resolve)
          .catch(reject);
      }
      
      if (response.statusCode !== 200) {
        reject(new Error(`HTTP ${response.statusCode}: ${response.statusMessage}`));
        return;
      }
      
      response.pipe(file);
      
      file.on('finish', () => {
        file.close();
        resolve();
      });
      
      file.on('error', (err) => {
        fs.unlink(outputPath, () => {});
        reject(err);
      });
    }).on('error', (err) => {
      reject(err);
    });
  });
}

async function downloadPdfJs(version) {
  const baseUrl = `https://github.com/mozilla/pdf.js/releases/download/v${version}`;
  const tempDir = path.join(__dirname, '..', 'temp', version);
  
  // Create temp directory
  if (!fs.existsSync(tempDir)) {
    fs.mkdirSync(tempDir, { recursive: true });
  }
  
  const files = [
    { url: `${baseUrl}/pdfjs-${version}-dist.zip`, name: `pdfjs-${version}-dist.zip` }
  ];
  
  console.log(`Downloading PDF.js v${version}...`);
  
  for (const file of files) {
    const outputPath = path.join(tempDir, file.name);
    console.log(`Downloading ${file.url}...`);
    
    try {
      await downloadFile(file.url, outputPath);
      console.log(`Downloaded: ${file.name}`);
    } catch (error) {
      console.error(`Failed to download ${file.name}:`, error.message);
      throw error;
    }
  }
  
  return tempDir;
}

module.exports = { downloadPdfJs, downloadFile };

if (require.main === module) {
  const version = process.argv[2];
  if (!version) {
    console.error('Please provide a version number: node download.js 3.11.174');
    process.exit(1);
  }
  
  downloadPdfJs(version)
    .then((tempDir) => {
      console.log(`Download completed. Files saved to: ${tempDir}`);
    })
    .catch((error) => {
      console.error('Download failed:', error.message);
      process.exit(1);
    });
}