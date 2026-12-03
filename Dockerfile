FROM node:22-slim
WORKDIR /app
COPY package.json bun.lock* ./
RUN npm install --no-audit --no-fund --legacy-peer-deps
COPY . .
# VITE_ vars are baked into the frontend at build time
ARG VITE_RAZORPAY_KEY_ID
ENV VITE_RAZORPAY_KEY_ID=$VITE_RAZORPAY_KEY_ID
RUN npm run build
ENV NODE_ENV=production PORT=8080 DATA_DIR=/data
EXPOSE 8080
CMD ["npx", "tsx", "server.ts"]
