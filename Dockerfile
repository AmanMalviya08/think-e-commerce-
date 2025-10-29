# --> Stage 1: deps + build (dev friendly)
FROM node:18-alpine AS base
WORKDIR /usr/src/app

# copy only package files first (cache optimization)
COPY package*.json ./
# install dependencies (dev or prod as you need)
RUN npm ci

# copy source
COPY . .

# expose port used by app
EXPOSE 5001

# default command for dev: use nodemon if present else node
CMD ["npm", "run", "dev"]