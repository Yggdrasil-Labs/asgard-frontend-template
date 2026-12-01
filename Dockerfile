FROM node:22-alpine AS builder
WORKDIR /app
COPY package.json pnpm-lock.yaml ./

# 只安装 packageManager 声明的 pnpm，不额外锁定本机 Node 补丁。
RUN package_manager="$(node -e 'const value = require("./package.json").packageManager; if (!/^pnpm@\d+\.\d+\.\d+$/.test(value)) process.exit(1); process.stdout.write(value)')" \
    && npm install -g "$package_manager"
RUN HUSKY=0 pnpm install --frozen-lockfile --config.engine-strict=true
COPY . .

# 前端 API 地址是公开构建配置，不能用于传递密钥。
ARG MODE=production
ARG VITE_API_BASE_URL
RUN case "$MODE" in production) VITE_API_BASE_URL="$VITE_API_BASE_URL" node -e 'try { const value = process.env.VITE_API_BASE_URL; const u = new URL(value); if (/^https?:[/][/][^/?#@\\\s\x00-\x1f\x7f]+[/]?$/i.test(value) && u.hostname) process.exit(0); } catch {} console.error("生产构建需要无凭据和路径的公开 API origin"); process.exit(1)' ;; test|development) ;; *) exit 1 ;; esac \
    && VITE_API_BASE_URL="$VITE_API_BASE_URL" pnpm exec vite build --mode "$MODE"

FROM nginx:alpine AS runner
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
