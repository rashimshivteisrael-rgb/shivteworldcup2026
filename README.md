This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Despliegue en Railway

Esta versión no usa Supabase ni otro servicio externo. Guarda la información en
un archivo JSON administrado por la propia aplicación.

1. Conecta este repositorio a un servicio de Railway.
2. Agrega un **Volume** al servicio y móntalo en `/data`. Sin volumen la web
   funciona, pero los datos se reinician después de un nuevo despliegue.
3. En **Variables**, agrega:
   - `DATA_DIR=/data`
   - `ADMIN_USERNAME=tu_usuario`
   - `ADMIN_PASSWORD=una_contraseña_segura`
4. Despliega el servicio.
5. En **Settings > Networking**, pulsa **Generate Domain**.

Railway ejecutará `npm run build`, iniciará la aplicación con `npm run start` y
comprobará `/api/health` antes de enviarle tráfico. No agregues manualmente una
variable `PORT`: Railway la proporciona y el servidor standalone de Next.js la usa.

### Primer acceso

Abre `/admin/login` e ingresa con `ADMIN_USERNAME` y `ADMIN_PASSWORD`. Desde el
panel podrás crear deportes, equipos, árbitros, usuarios y partidos. Si no
configuras esas variables, el acceso inicial de desarrollo es `admin` /
`admin2026`; no uses esa contraseña en una web pública.
