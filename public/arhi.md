/**
x2pay.online 
*autor: B Marius BM2027
* pay services undr QR code 
*/

my-iot-multilang-app/
├── prisma/
│   └── schema.prisma
├── messages/
│   ├── ro.json
│   ├── en.json
│   └── hu.json
└── src/
    ├── middleware.ts
    ├── i18n/
    │   ├── request.ts
    │   └── routing.ts
    ├── lib/
    │   ├── prisma.ts
    │   ├── auth.ts
    │   ├── viva.ts
    │   └── emqx-api.ts
    ├── providers/
    │   └── MqttProvider.tsx
    ├── components/
    │   ├── auth/
    │   ├── dashboard/
    │   ├── iot/
    │   ├── layout/
    │   └── ui/
    └── app/
        ├── not-found.tsx
        ├── api/
        │   ├── auth/[...nextauth]/route.ts
        │   ├── iot/
        │   │   ├── webhook/route.ts
        │   │   └── auth/route.ts
        │   └── payments/viva/
        │       ├── create-order/route.ts
        │       ├── webhook/route.ts
        │       └── connect-merchant/route.ts
        └── [locale]/
            ├── layout.tsx
            ├── not-found.tsx
            ├── (public)/
            │   ├── layout.tsx
            │   ├── page.tsx
            │   ├── about/page.tsx
            │   ├── contact/page.tsx
            │   ├── pricing/page.tsx
            │   ├── pay/[deviceId]/page.tsx
            │   ├── payment-success/page.tsx
            │   └── payment-fail/page.tsx
            ├── (auth)/
            │   ├── layout.tsx
            │   ├── login/page.tsx
            │   ├── register/page.tsx
            │   └── forgot-password/page.tsx
            └── (dashboard)/
                ├── layout.tsx
                └── dashboard/
                    ├── page.tsx
                    ├── devices/
                    │   ├── page.tsx
                    │   └── [deviceId]/page.tsx
                    ├── alerts/page.tsx
                    ├── profile/page.tsx
                    ├── settings/page.tsx
                    ├── billing/
                    │   ├── page.tsx
                    │   └── viva-setup/page.tsx
                    └── users/
                        ├── page.tsx
                        └── [id]/page.tsx
