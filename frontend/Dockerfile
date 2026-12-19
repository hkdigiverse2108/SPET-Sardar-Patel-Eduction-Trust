FROM node:22-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

ARG VITE_API_URL=http://localhost:4000/api
ARG VITE_APP_NAME="SPET Education Portal"
ARG VITE_APP_SHORT_NAME=SPET
ARG VITE_WHITE_LABEL_PARTNER="HK Digiverse LLP"

ENV VITE_API_URL=$VITE_API_URL
ENV VITE_APP_NAME=$VITE_APP_NAME
ENV VITE_APP_SHORT_NAME=$VITE_APP_SHORT_NAME
ENV VITE_WHITE_LABEL_PARTNER=$VITE_WHITE_LABEL_PARTNER

RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
