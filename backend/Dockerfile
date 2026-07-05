# Dockerfile
# Render (and most container hosts) run this to build and start the backend.
#
# We need three things in the same image: Node (to run our Express server),
# Python + pip (yt-dlp is a Python package), and FFmpeg (yt-dlp shells out to
# it for merging/converting formats). node:22-slim is Debian-based, so we can
# apt-get the rest on top of it.

FROM node:22-slim

# --no-install-recommends keeps the image smaller; --break-system-packages is
# required on newer Debian/pip combos that otherwise refuse global installs.
RUN apt-get update && \
    apt-get install -y --no-install-recommends python3 python3-pip ffmpeg && \
    pip3 install --no-cache-dir --break-system-packages yt-dlp && \
    apt-get clean && \
    rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Copy just the manifest first so Docker can cache the npm install layer
# separately from your source code — subsequent builds are much faster
# unless package.json itself changes.
COPY package*.json ./
RUN npm install --omit=dev

COPY . .

# Render injects its own PORT env var at runtime; config/index.js already
# reads process.env.PORT, so nothing else to configure here.
EXPOSE 5000

CMD ["node", "server.js"]
