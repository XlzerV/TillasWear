const sharp = require("sharp");

(async () => {
  const base = await sharp("public/brand/hero-bg.jpg")
    .resize(1200, 630, { fit: "cover", position: "attention" })
    .modulate({ brightness: 0.55 })
    .toBuffer();

  const svg = Buffer.from(`
    <svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
      <rect width="1200" height="630" fill="#0E1113" opacity="0.35"/>
      <text x="600" y="150" text-anchor="middle" fill="#FFFFFF" font-family="Arial, sans-serif" font-size="18" letter-spacing="8">TILLASWEAR</text>
      <text x="600" y="340" text-anchor="middle" fill="#FFFFFF" font-family="Arial Black, sans-serif" font-size="140" letter-spacing="4">TILLAS</text>
      <text x="600" y="395" text-anchor="middle" fill="#FFFFFF" font-family="Arial, sans-serif" font-size="22" letter-spacing="12">ROOTS NEVER FADE</text>
      <rect x="552" y="435" width="48" height="4" fill="#0D5C34"/>
      <rect x="600" y="435" width="48" height="4" fill="#D4AF37"/>
      <text x="600" y="510" text-anchor="middle" fill="#FFFFFF" opacity="0.7" font-family="Arial, sans-serif" font-size="14" letter-spacing="6">DJURDJURA · KABYLIE · ALGÉRIE</text>
    </svg>`);

  await sharp(base)
    .composite([{ input: svg }])
    .jpeg({ quality: 88 })
    .toFile("public/brand/og.jpg");

  console.log("Created public/brand/og.jpg");
})();
