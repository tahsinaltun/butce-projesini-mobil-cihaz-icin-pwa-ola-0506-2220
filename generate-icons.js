const { PNG } = require('pngjs');
const fs = require('fs');
const path = require('path');

function createIcon(size, outputPath) {
  const png = new PNG({ width: size, height: size });
  
  const r = Math.floor(size * 0.15);
  
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      
      let red = 37, green = 99, blue = 235, alpha = 255;
      
      const dx = Math.min(x, size - 1 - x);
      const dy = Math.min(y, size - 1 - y);
      
      if (dx < r && dy < r) {
        const dist = Math.sqrt((dx - r) ** 2 + (dy - r) ** 2);
        if (dist > 2) {
          alpha = 0;
        } else if (dist > 0) {
          alpha = Math.floor((2 - dist) * 127);
        }
      } else if (dx < r || dy < r) {
        alpha = 0;
      }
      
      const cx = size / 2;
      const cy = size / 2;
      const fontSize = size * 0.45;
      
      const relX = (x - cx) / size;
      const relY = (y - cy) / size;
      
      if (alpha > 0) {
        const inText = 
          Math.abs(relY) < fontSize / size * 0.35 &&
          Math.abs(relX) < fontSize / size * 0.45;
        
        if (inText) {
          red = 255;
          green = 255;
          blue = 255;
        }
      }
      
      png.data[idx] = red;
      png.data[idx + 1] = green;
      png.data[idx + 2] = blue;
      png.data[idx + 3] = alpha;
    }
  }
  
  png.pack().pipe(fs.createWriteStream(outputPath));
  console.log(`Created: ${outputPath}`);
}

const iconsDir = path.join(__dirname, 'icons');
createIcon(192, path.join(iconsDir, 'icon-192.png'));
createIcon(512, path.join(iconsDir, 'icon-512.png'));
