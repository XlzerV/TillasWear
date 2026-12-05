const sharp = require("sharp");

(async () => {
  const base = await sharp("public/images/hero-1.jpg")
    .resize(1200, 630, { fit: "cover", position: "attention" })
    .modulate({ brightness: 0.55 })
    .toBuffer();

  const svg = Buffer.from(`
    <svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
      <rect width="1200" height="630" fill="#0B0B0B" opacity="0.28"/>
      <text x="64" y="90" fill="#C8A24A" font-family="Arial, sans-serif" font-size="18" letter-spacing="6">ALGÉRIE — STREETWEAR</text>
      <text x="60" y="300" fill="#F5F2EC" font-family="Arial Black, sans-serif" font-size="112" letter-spacing="-5">TILLIS</text>
      <text x="60" y="405" fill="#F5F2EC" font-family="Arial Black, sans-serif" font-size="112" letter-spacing="-5">WEAR</text>
      <rect x="64" y="450" width="80" height="4" fill="#C8A24A"/>
      <text x="64" y="510" fill="#F5F2EC" font-family="Arial, sans-serif" font-size="24" letter-spacing="7">CULTURE. IDENTITÉ. STYLE.</text>
      <text x="1136" y="578" text-anchor="end" fill="#F5F2EC" font-family="Arial, sans-serif" font-size="15" letter-spacing="3">WWW.TILLASWEAR.COM</text>
    </svg>`);

  await sharp(base)
    .composite([{ input: svg }])
    .jpeg({ quality: 88 })
    .toFile("public/images/og.jpg");

  console.log("Created public/images/og.jpg");
})();
