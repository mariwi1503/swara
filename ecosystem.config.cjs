/* eslint-disable @typescript-eslint/no-require-imports -- PM2 membaca file ini sebagai CommonJS */
// Konfigurasi PM2 untuk production (lihat DEPLOY.md). Jangan pakai mode cluster:
// cache halaman disimpan per proses, jadi perubahan dari admin tidak akan sampai ke proses lain.
const path = require("node:path");
const { parsed } = require("dotenv").config({ path: path.join(__dirname, ".env"), quiet: true });

const port = parsed?.PORT;
if (!/^\d+$/.test(port ?? "")) {
  throw new Error("PORT belum diisi dengan angka di file .env (lihat .env.example).");
}

module.exports = {
  apps: [
    {
      name: "swara",
      cwd: __dirname,
      script: "node_modules/next/dist/bin/next",
      args: `start -H 127.0.0.1 -p ${port}`,
      instances: 1,
      exec_mode: "fork",
      env: { NODE_ENV: "production" },
    },
  ],
};
