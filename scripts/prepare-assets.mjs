import { createRequire } from "node:module";
import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
const require = createRequire(resolve("frontend/package.json"));
const sharp = require("sharp");
const destination = resolve("frontend/public/images");
await mkdir(destination, { recursive: true });
const source = process.argv[2];
if (!source) throw new Error("Pass the original generated-image directory as the first argument. Optimized project assets are already included.");
const assets = {
  organizer: "exec-168ad125-f340-4bff-a824-b9ece32f198b.png",
  "organizer-detail": "exec-507ab292-5770-46f1-b722-afe61c429f35.png",
  notebook: "exec-e03b8816-4e15-47f1-9af0-1e4729c47591.png",
  stand: "exec-5504793f-7e1f-461a-985f-41a16498377b.png",
  mat: "exec-b563ada0-e027-4a8c-9d7e-b9196a8c3d7c.png",
  cables: "exec-1f058e54-0182-4314-b06e-c5acf22d5230.png",
  carry: "exec-ef754e57-a58d-4168-b81d-2b2523b997e1.png",
  nameplate: "exec-ec0b1b08-7152-4103-a26c-0ecdc9e20a6c.png",
  bundle: "exec-34b52fdb-2546-44a7-960a-6a785e3876da.png",
};
for (const [name, file] of Object.entries(assets)) {
  if (process.argv[3] && name !== process.argv[3]) continue;
  await sharp(resolve(source, file)).resize(1536, 1024, { fit: "inside", withoutEnlargement: true }).webp({ quality: 85 }).toFile(resolve(destination, `${name}.webp`));
  console.log(`Prepared ${name}.webp`);
}
