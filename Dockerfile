FROM nginx:alpine
COPY index.html logic.js app.js /usr/share/nginx/html/
