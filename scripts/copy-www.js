/**
 * Build script: copies web source files into the www/ directory
 * that Capacitor uses as its webDir.
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const WWW = path.join(ROOT, 'www');

// Files and directories to copy into www/
const ITEMS = [
    'index.html',
    'app.js',
    'styles.css',
    'sw.js',
    'manifest.json',
    'icons'
];

// Recursively copy a file or directory
function copyRecursive(src, dest) {
    const stat = fs.statSync(src);
    if (stat.isDirectory()) {
        fs.mkdirSync(dest, { recursive: true });
        for (const child of fs.readdirSync(src)) {
            copyRecursive(path.join(src, child), path.join(dest, child));
        }
    } else {
        fs.copyFileSync(src, dest);
    }
}

// Clean and recreate www/
if (fs.existsSync(WWW)) {
    fs.rmSync(WWW, { recursive: true, force: true });
}
fs.mkdirSync(WWW, { recursive: true });

// Copy each item
for (const item of ITEMS) {
    const src = path.join(ROOT, item);
    const dest = path.join(WWW, item);
    if (fs.existsSync(src)) {
        copyRecursive(src, dest);
        console.log(`  ✓ ${item}`);
    } else {
        console.warn(`  ⚠ ${item} not found, skipping`);
    }
}

console.log('\n✅ www/ directory ready for Capacitor.\n');
