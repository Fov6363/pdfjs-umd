const { rollup } = require('rollup');
const { downloadPdfJs } = require('./download');
const { extractPdfJs } = require('./extract');
const VersionManager = require('./version-manager');
const { createPdfConfig, createWorkerConfig } = require('../rollup.config.dynamic');
const path = require('path');
const fs = require('fs');

async function buildVersion(version) {
  console.log(`\n=== Building PDF.js v${version} ===`);
  
  const versionManager = new VersionManager();
  const tempDir = path.join(__dirname, '..', 'temp', version);
  const buildDir = path.join(__dirname, '..', 'build');
  
  try {
    // Step 1: Download
    console.log('Step 1: Downloading...');
    await downloadPdfJs(version);
    
    // Step 2: Extract
    console.log('Step 2: Extracting...');
    const mjsFiles = extractPdfJs(version);
    
    // Step 3: Build with Rollup
    console.log('Step 3: Building with Rollup...');
    
    // Ensure build directory exists
    if (!fs.existsSync(buildDir)) {
      fs.mkdirSync(buildDir, { recursive: true });
    }
    
    // Build main PDF.js
    console.log('Building pdf.umd.js...');
    const pdfConfig = createPdfConfig(version, tempDir);
    const pdfBundle = await rollup(pdfConfig);
    await pdfBundle.write(pdfConfig.output);
    await pdfBundle.close();
    
    // Build worker
    console.log('Building pdf.worker.umd.js...');
    const workerConfig = createWorkerConfig(version, tempDir);
    const workerBundle = await rollup(workerConfig);
    await workerBundle.write(workerConfig.output);
    await workerBundle.close();
    
    // Step 4: Copy to version directory
    console.log('Step 4: Copying to dist directory...');
    const versionDir = versionManager.copyVersionFiles(version, buildDir);
    
    // Step 5: Cleanup temp files
    console.log('Step 5: Cleaning up temp files...');
    if (fs.existsSync(tempDir)) {
      fs.rmSync(tempDir, { recursive: true, force: true });
    }
    
    console.log(`\n✅ Successfully built PDF.js v${version}`);
    console.log(`📁 Files available in: ${versionDir}`);
    
    return versionDir;
    
  } catch (error) {
    console.error(`\n❌ Build failed for PDF.js v${version}:`, error.message);
    
    // Cleanup on failure
    if (fs.existsSync(tempDir)) {
      fs.rmSync(tempDir, { recursive: true, force: true });
    }
    
    throw error;
  }
}

async function main() {
  const version = process.argv[2];
  
  if (!version) {
    console.error('Usage: node build.js <version>');
    console.error('Example: node build.js 3.11.174');
    process.exit(1);
  }
  
  // Validate version format (basic check)
  if (!/^\d+\.\d+\.\d+$/.test(version)) {
    console.error('Invalid version format. Expected format: x.y.z (e.g., 3.11.174)');
    process.exit(1);
  }
  
  try {
    await buildVersion(version);
    
    // Show available versions
    const versionManager = new VersionManager();
    const versions = versionManager.listVersions();
    console.log('\n📋 Available versions:');
    versions.forEach(v => {
      const info = versionManager.getVersionInfo(v);
      console.log(`  ${v} (built: ${info ? new Date(info.buildDate).toLocaleString() : 'unknown'})`);
    });
    
  } catch (error) {
    console.error('Build process failed:', error.message);
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}

module.exports = { buildVersion };