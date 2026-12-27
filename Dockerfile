FROM node:20-alpine

WORKDIR /app

# Salin package.json dan install dependency terlebih dahulu (memanfaatkan Build Cache)
COPY package.json ./
RUN npm install --omit=dev

# Salin sisa kode aplikasi
COPY server.js ./

# Port default yang digunakan aplikasi
EXPOSE 3000

# Perintah menjalankan server
CMD ["node", "server.js"]
