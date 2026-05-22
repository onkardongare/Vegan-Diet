// scripts/compress-images.js
// Run with: node scripts/compress-images.js

const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const FABRIC_DIR = path.join(__dirname, '..', 'assets', 'fabrics');
const THREADS_DIR = path.join(__dirname, '..', 'assets', 'threads');
const BACKUP_DIR = path.join(__dirname, '..', 'assets', 'fabrics_backup');

// Target size for fabric images
const TARGET_SIZE = 600; // 600x600 pixels
const QUALITY = 80; // JPEG quality (0-100)

async function compressImages(dirPath, targetSize = TARGET_SIZE) {
    const files = fs.readdirSync(dirPath).filter(f =>
        f.endsWith('.png') || f.endsWith('.jpg') || f.endsWith('.jpeg')
    );

    console.log(`Found ${files.length} images in ${dirPath}`);

    for (const file of files) {
        const inputPath = path.join(dirPath, file);
        const baseName = path.basename(file, path.extname(file));
        const outputPath = path.join(dirPath, `${baseName}_compressed.jpg`);

        try {
            const stats = fs.statSync(inputPath);
            const sizeMB = (stats.size / (1024 * 1024)).toFixed(2);

            await sharp(inputPath)
                .resize(targetSize, targetSize, {
                    fit: 'cover',
                    withoutEnlargement: true
                })
                .jpeg({ quality: QUALITY })
                .toFile(outputPath);

            const newStats = fs.statSync(outputPath);
            const newSizeMB = (newStats.size / (1024 * 1024)).toFixed(2);

            console.log(`✓ ${file}: ${sizeMB} MB → ${newSizeMB} MB`);
        } catch (error) {
            console.error(`✗ Error processing ${file}:`, error.message);
        }
    }
}

async function main() {
    console.log('\n🖼️  Image Compression Script\n');
    console.log('========================================\n');

    // Create backup directory
    if (!fs.existsSync(BACKUP_DIR)) {
        fs.mkdirSync(BACKUP_DIR, { recursive: true });
    }

    // Compress fabrics
    if (fs.existsSync(FABRIC_DIR)) {
        console.log('📁 Compressing fabric images...\n');
        await compressImages(FABRIC_DIR, 600);
    }

    // Compress threads (smaller size needed)
    if (fs.existsSync(THREADS_DIR)) {
        console.log('\n📁 Compressing thread images...\n');
        await compressImages(THREADS_DIR, 400);
    }

    console.log('\n✅ Done! Review the *_compressed.jpg files.');
    console.log('If satisfied, you can delete the original PNG files.\n');
}

main();
