FROM node:26-alpine AS builder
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
RUN case "$MODE" in production|test|development) ;; *) exit 1 ;; esac \
    && VITE_API_BASE_URL="$VITE_API_BASE_URL" pnpm exec vite build --mode "$MODE"

FROM nginx:alpine AS runner
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
