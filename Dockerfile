FROM nginx:alpine
RUN rm -rf /usr/share/nginx/html/*
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY index.html resume.html script.js styles.css login.html /usr/share/nginx/html/
EXPOSE 80
