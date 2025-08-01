const AdmZip = require('adm-zip');
const fs = require('fs');
const path = require('path');

function extractPdfJs(version) {
  const tempDir = path.join(__dirname, '..', 'temp', version);
  const zipPath = path.join(tempDir, `pdfjs-${version}-dist.zip`);
  const extractDir = path.join(tempDir, 'extracted');
  
  if (!fs.existsSync(zipPath)) {
    throw new Error(`Zip file not found: ${zipPath}`);
  }
  
  console.log(`Extracting PDF.js v${version}...`);
  
  // Extract zip file
  const zip = new AdmZip(zipPath);
  zip.extractAllTo(extractDir, true);
  
  // Find the mjs files
  const buildDir = path.join(extractDir, 'build');
  const mjsFiles = {
    pdf: path.join(buildDir, 'pdf.mjs'),
    worker: path.join(buildDir, 'pdf.worker.mjs')
  };
  
  // Verify files exist
  for (const [name, filePath] of Object.entries(mjsFiles)) {
    if (!fs.existsSync(filePath)) {
      throw new Error(`Required file not found: ${filePath}`);
    }
  }
  
  console.log('Extraction completed. Found files:');
  console.log(`- pdf.mjs: ${mjsFiles.pdf}`);
  console.log(`- pdf.worker.mjs: ${mjsFiles.worker}`);
  
  return mjsFiles;
}

module.exports = { extractPdfJs };

if (require.main === module) {
  const version = process.argv[2];
  if (!version) {
    console.error('Please provide a version number: node extract.js 3.11.174');
    process.exit(1);
  }
  
  try {
    const files = extractPdfJs(version);
    console.log('Extraction successful:', files);
  } catch (error) {
    console.error('Extraction failed:', error.message);
    process.exit(1);
  }
}