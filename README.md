# 🐾 Poodles & Poms — Gestión Documental & Firma Electrónica

Plataforma full-stack para el criadero/boutique exclusiva **Poodles & Poms**: emisión de
**Documentos de Visita** y **Contratos de Separación**, con plantillas editables, enlaces únicos
de firma táctil (`/firmar/[token]`) y evidencia de auditoría (firma en Base64 + timestamp + IP).

## Stack

- **Next.js 16 (App Router) + TypeScript**
- **Tailwind CSS v4** — paleta crema/beige, carbón y dorado suave (ver `src/app/globals.css`)
- **PostgreSQL (Neon compatible) + Drizzle ORM** (`src/db/schema.ts`)
- **Resend** para correos transaccionales (`RESEND_API_KEY`, `ADMIN_EMAIL`)
- **Canvas HTML5 nativo** para la firma táctil (`src/components/SignaturePad.tsx`)
- Webhook opcional `WEBHOOK_NOTIFY_URL` (WhatsApp/Telegram)
- Desplegable en **Cloudflare Pages / Workers** (Node runtime)

## Estructura

```
src/
├── app/
│   ├── page.tsx                        # Landing de marca
│   ├── login/page.tsx                  # Acceso admin (contraseña)
│   ├── admin/
│   │   ├── layout.tsx                  # Guardia de sesión + nav
│   │   ├── page.tsx                    # Dashboard (stats + tabla con filtros)
│   │   ├── nuevo/page.tsx              # Generador VISITA / SEPARACION + preview en vivo
│   │   ├── plantillas/page.tsx         # Editor de plantillas {{variables}}
│   │   └── documentos/[id]/page.tsx    # Visor firmado + sello de auditoría + @media print
│   ├── firmar/[token]/page.tsx         # Vista pública del cliente (sin login)
│   └── api/
│       ├── auth/login|logout/route.ts
│       ├── documentos/route.ts                 # GET (lista) / POST (crear + enviar correo)
│       ├── documentos/[id]/route.ts            # GET detalle + logs
│       ├── documentos/[id]/reenviar/route.ts   # POST reenviar correo
│       ├── documentos/[id]/firmar/route.ts     # POST firma pública (token) + avisos
│       └── plantillas/route.ts                 # GET / PUT plantillas
├── components/     # Logo, SignaturePad (canvas táctil), DocumentView, DashboardClient, …
├── db/             # index.ts (pool + drizzle) · schema.ts (templates, documents, audit_logs)
└── lib/            # auth (sesión HMAC), tokens, templates ({{vars}}), mail (Resend), seed, serialize
```

## Esquema de base de datos (Drizzle)

- **`templates`** — `id, tipo (VISITA|SEPARACION, unique), titulo, contenido, creado_en, actualizado_en`
- **`documents`** — `id, token (unique), tipo, estado (PENDIENTE|FIRMADO), datos (jsonb),
  firma (text base64), ip, user_agent, firmado_en, enviado_en, plantilla_titulo,
  plantilla_contenido (snapshot), creado_en`
- **`audit_logs`** — `id, documento_id (FK cascade), accion, detalle (jsonb), ip, user_agent, creado_en`

Aplicar cambios: `npx drizzle-kit push`

## Variables de entorno (ver `.env.example`)

```
DATABASE_URL=postgresql://...          # Neon: ...?sslmode=require
RESEND_API_KEY=re_...
RESEND_FROM="Poodles & Poms <no-reply@tudominio.com>"
ADMIN_EMAIL=admin@poodlesandpoms.com   # notificación al admin al firmar
ADMIN_PASSWORD=...                     # acceso /login y firma de sesión
NEXT_PUBLIC_APP_URL=https://tu-dominio # enlaces /firmar/[token]
WEBHOOK_NOTIFY_URL=                    # opcional: alerta WhatsApp/Telegram
```

## Flujos

1. **Admin** crea documento en `/admin/nuevo` → snapshot de plantilla + token → correo al cliente
   con botón a `/firmar/[token]`.
2. **Cliente** abre el enlace (sin login): en **VISITA** completa sus datos; en **SEPARACION** solo
   revisa. Traza su firma en el canvas y confirma.
3. `POST /api/documentos/[token]/firmar` guarda datos + firma + timestamp + IP, marca `FIRMADO`,
   y dispara: correo al **ADMIN_EMAIL** con enlace al documento en el panel + webhook opcional +
   correo de confirmación al cliente.
4. `/admin/documentos/[id]` muestra el documento firmado con sello de auditoría e
   **Imprimir / Descargar PDF** (`@media print` limpio).

## Scripts

```
npm run dev        # desarrollo
npm run build      # producción
npx drizzle-kit push   # aplicar esquema
```
