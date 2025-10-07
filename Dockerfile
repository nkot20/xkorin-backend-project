# Utilise Node 18 officiel
FROM node:18

# Dossier de travail à l’intérieur du conteneur
WORKDIR /app

# Copie les fichiers de dépendances
COPY package*.json ./

# Installe les dépendances (sans nodemon)
RUN npm ci --omit=dev

# Copie le reste du code
COPY . .

# Installe les librairies nécessaires à Puppeteer
RUN apt-get update && apt-get install -y \
    libnss3 \
    libatk-bridge2.0-0 \
    libx11-xcb1 \
    libxcomposite1 \
    libxcursor1 \
    libxdamage1 \
    libxi6 \
    libxtst6 \
    libxrandr2 \
    libasound2 \
    libpangocairo-1.0-0 \
    libatk1.0-0 \
    libcups2 \
    libdrm2 \
    libgbm1 \
    libxkbcommon-x11-0 \
    libpango-1.0-0 \
    fonts-liberation \
    libappindicator3-1 \
    libxshmfence1 \
    xdg-utils \
    lsb-release \
  && rm -rf /var/lib/apt/lists/*

EXPOSE 4005

CMD ["node", "bin/www"]
