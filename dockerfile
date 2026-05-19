FROM node:26-bookworm

WORKDIR /app

COPY . .

RUN npm install
RUN cd client && npm install
RUN cd client && npm run build

EXPOSE 5000

ENV NODE_ENV=production

CMD ["npm", "start"]