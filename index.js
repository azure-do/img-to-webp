import sharp from "sharp";
import fs from "fs";
import path from "path";
import readline from "readline";

const inputDir = "./assets/images";
const outputDir = "./assets/images/optimized";

// Ensure output folder exists
fs.mkdirSync(outputDir, { recursive: true });

function processToWebp(size, folderPath, relativePath = "") {
  const files = fs.readdirSync(folderPath);
  files.forEach((file) => {
    const fullPath = path.join(folderPath, file);
    const stat = fs.statSync(fullPath);

    if (stat.isDirectory()) {
      processToWebp(size, fullPath, path.join(relativePath, file));
    } else if (/\.(jpe?g|png|webp)$/i.test(file)) {
      const outputSubDir = path.join(outputDir, relativePath);
      fs.mkdirSync(outputSubDir, { recursive: true });

      const baseName = path.parse(file).name;
      const outputFile = path.join(outputSubDir, `${baseName}.webp`);

      if (fs.existsSync(outputFile)) {
        console.log(`⏭️  Skipping ${outputFile} (already exists)`);
        return;
      }

      sharp(fullPath)
        .resize({ width: size })
        .webp()
        .toFile(outputFile)
        .then(() =>
          console.log(`✅ Created ${relativePath}/${path.basename(outputFile)}`)
        )
        .catch((err) => console.error(`❌ Error processing ${file}: ${err.message}`));
    }
  });
}

function processWebpToPng(size, folderPath, relativePath = "") {
  const files = fs.readdirSync(folderPath);
  files.forEach((file) => {
    const fullPath = path.join(folderPath, file);
    const stat = fs.statSync(fullPath);

    if (stat.isDirectory()) {
      processWebpToPng(size, fullPath, path.join(relativePath, file));
    } else if (/\.webp$/i.test(file)) {
      const outputSubDir = path.join(outputDir, relativePath);
      fs.mkdirSync(outputSubDir, { recursive: true });

      const baseName = path.parse(file).name;
      const outputFile = path.join(outputSubDir, `${baseName}.png`);

      if (fs.existsSync(outputFile)) {
        console.log(`⏭️  Skipping ${outputFile} (already exists)`);
        return;
      }

      sharp(fullPath)
        .resize({ width: size })
        .png()
        .toFile(outputFile)
        .then(() =>
          console.log(`✅ Created ${relativePath}/${path.basename(outputFile)}`)
        )
        .catch((err) => console.error(`❌ Error processing ${file}: ${err.message}`));
    }
  });
}

// Prompt user for mode and size
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

console.log("Choose mode:");
console.log("  1) Convert images to WebP (resize)");
console.log("  2) Convert WebP images to PNG (resize)");
rl.question("> ", (modeInput) => {
  const mode = modeInput.trim();
  if (mode !== "1" && mode !== "2") {
    console.error("❌ Invalid input. Please enter 1 or 2.");
    rl.close();
    process.exit(1);
  }

  console.log("\nEnter the width (number) to resize images to:");
  rl.question("> ", (input) => {
    const size = Number(input);
    if (!input || isNaN(size) || size <= 0) {
      console.error("❌ Invalid input. Please enter a positive number.");
      rl.close();
      process.exit(1);
    }

    if (mode === "1") {
      processToWebp(size, inputDir);
    } else {
      processWebpToPng(size, inputDir);
    }
    rl.close();
  });
});