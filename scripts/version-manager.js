const fs = require('fs');
const path = require('path');

class VersionManager {
  constructor() {
    this.distDir = path.join(__dirname, '..', 'dist');
    this.ensureDistDir();
  }
  
  ensureDistDir() {
    if (!fs.existsSync(this.distDir)) {
      fs.mkdirSync(this.distDir, { recursive: true });
    }
  }
  
  getVersionDir(version) {
    return path.join(this.distDir, version);
  }
  
  ensureVersionDir(version) {
    const versionDir = this.getVersionDir(version);
    if (!fs.existsSync(versionDir)) {
      fs.mkdirSync(versionDir, { recursive: true });
    }
    return versionDir;
  }
  
  copyVersionFiles(version, buildDir) {
    const versionDir = this.ensureVersionDir(version);
    
    const filesToCopy = [
      { src: path.join(buildDir, 'pdf.umd.js'), dest: 'pdf.umd.js' },
      { src: path.join(buildDir, 'pdf.umd.js.map'), dest: 'pdf.umd.js.map' },
      { src: path.join(buildDir, 'pdf.worker.umd.js'), dest: 'pdf.worker.umd.js' },
      { src: path.join(buildDir, 'pdf.worker.umd.js.map'), dest: 'pdf.worker.umd.js.map' }
    ];
    
    for (const file of filesToCopy) {
      if (fs.existsSync(file.src)) {
        const destPath = path.join(versionDir, file.dest);
        fs.copyFileSync(file.src, destPath);
        console.log(`Copied: ${file.dest} -> ${destPath}`);
      } else {
        console.warn(`Source file not found: ${file.src}`);
      }
    }
    
    // Create version info file
    const versionInfo = {
      version: version,
      buildDate: new Date().toISOString(),
      files: filesToCopy.map(f => f.dest)
    };
    
    fs.writeFileSync(
      path.join(versionDir, 'version.json'),
      JSON.stringify(versionInfo, null, 2)
    );
    
    console.log(`Version ${version} files saved to: ${versionDir}`);
    return versionDir;
  }
  
  listVersions() {
    if (!fs.existsSync(this.distDir)) {
      return [];
    }
    
    return fs.readdirSync(this.distDir)
      .filter(item => {
        const itemPath = path.join(this.distDir, item);
        return fs.statSync(itemPath).isDirectory();
      })
      .sort((a, b) => {
        // Sort versions in descending order
        return b.localeCompare(a, undefined, { numeric: true, sensitivity: 'base' });
      });
  }
  
  getVersionInfo(version) {
    const versionDir = this.getVersionDir(version);
    const infoPath = path.join(versionDir, 'version.json');
    
    if (!fs.existsSync(infoPath)) {
      return null;
    }
    
    try {
      return JSON.parse(fs.readFileSync(infoPath, 'utf8'));
    } catch (error) {
      console.error(`Failed to read version info for ${version}:`, error.message);
      return null;
    }
  }
  
  removeVersion(version) {
    const versionDir = this.getVersionDir(version);
    if (fs.existsSync(versionDir)) {
      fs.rmSync(versionDir, { recursive: true, force: true });
      console.log(`Removed version: ${version}`);
      return true;
    }
    return false;
  }
}

module.exports = VersionManager;

if (require.main === module) {
  const manager = new VersionManager();
  const command = process.argv[2];
  
  switch (command) {
    case 'list':
      const versions = manager.listVersions();
      console.log('Available versions:');
      versions.forEach(version => {
        const info = manager.getVersionInfo(version);
        console.log(`  ${version} (built: ${info ? info.buildDate : 'unknown'})`);
      });
      break;
      
    case 'info':
      const version = process.argv[3];
      if (!version) {
        console.error('Please provide a version: node version-manager.js info 3.11.174');
        process.exit(1);
      }
      const info = manager.getVersionInfo(version);
      if (info) {
        console.log(JSON.stringify(info, null, 2));
      } else {
        console.log(`Version ${version} not found or info unavailable`);
      }
      break;
      
    case 'remove':
      const removeVersion = process.argv[3];
      if (!removeVersion) {
        console.error('Please provide a version: node version-manager.js remove 3.11.174');
        process.exit(1);
      }
      manager.removeVersion(removeVersion);
      break;
      
    default:
      console.log('Usage:');
      console.log('  node version-manager.js list');
      console.log('  node version-manager.js info <version>');
      console.log('  node version-manager.js remove <version>');
  }
}