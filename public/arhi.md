x2pay.online
│
├── prisma/schema.prisma        Baza de date: utilizatori, aparate, plăți, alerte, conturi Viva ale comercianților
│
├── messages/                   Textele site-ului, pe limbi (aceeași structură de chei în toate trei)
│   ├── ro.json                 Română (limba de bază)
│   ├── en.json                 Engleză
│   └── hu.json                 Maghiară
│
└── src/
    ├── proxy.ts           Rulează înaintea fiecărei pagini: alege limba din URL (/ro, /en, /hu)
    │                           și blochează /dashboard pentru cine nu e logat
    │
    ├── i18n/
    │   ├── routing.ts          Lista limbilor și limba implicită
    │   └── request.ts          Încarcă fișierul de mesaje potrivit limbii cerute
    │
    ├── lib/                    Cod fără interfață, folosit pe server
    │   ├── prisma.ts           O singură conexiune la baza de date, refolosită în tot proiectul
    │   ├── auth.ts             Configurarea autentificării (NextAuth): login, sesiune, roluri
    │   ├── viva.ts             Apelurile către Viva: creare comandă de plată, verificare plată,
    │   │                       conectare cont comerciant
    │   └── emqx-api.ts         Apelurile către API-ul EMQX: creare/ștergere utilizatori MQTT
    │                           pentru aparate, reguli de acces
    │
    ├── providers/
    │   └── MqttProvider.tsx    Componentă de browser: se conectează la EMQX (WebSocket) și
    │                           dă datele live (temperatură, stare) tuturor paginilor din dashboard
    │
    ├── components/
    │   ├── auth/               Formularele de login, înregistrare, resetare parolă
    │   ├── dashboard/          Meniul lateral, tabele, carduri de statistici
    │   ├── iot/                Cardul unui aparat, indicatori live, grafic de temperatură
    │   ├── layout/             Header și footer ale site-ului public
    │   └── ui/                 Piese mici refolosite: butoane, câmpuri, modale, toast
    │
    └── app/
        ├── not-found.tsx       Pagina 404 pentru adrese fără limbă
        │
        ├── api/                Endpoint-uri chemate de alte sisteme, nu de vizitatori
        │   ├── auth/[...nextauth]/route.ts
        │   │                   Punctul de intrare pentru login/logout/sesiune (NextAuth)
        │   ├── iot/
        │   │   ├── auth/route.ts     EMQX întreabă aici „are voie acest aparat să se conecteze?"
        │   │   │                     (verifică ID-ul și cheia aparatului)
        │   │   └── webhook/route.ts  EMQX trimite aici mesajele aparatelor (telemetrie, vânzări,
        │   │                         alerte), iar aici le salvezi în baza de date
        │   └── payments/viva/
        │       ├── create-order/route.ts     Pornește o plată: calculează suma pe server, cere
        │       │                             comanda de la Viva și întoarce linkul de plată
        │       ├── webhook/route.ts          Viva anunță aici că plata a reușit sau a eșuat;
        │       │                             de aici comanzi aparatului să toarne laptele
        │       └── connect-merchant/route.ts Revenirea după ce un comerciant și-a conectat
        │                                     contul Viva
        │
        └── [locale]/           Tot ce vede omul, sub /ro, /en, /hu
            ├── layout.tsx      Învelișul comun: <html lang>, fonturi, mesajele de traducere
            ├── not-found.tsx   Pagina 404 tradusă
            │
            ├── (public)/       Pagini deschise oricui
            │   ├── layout.tsx            Header și footer
            │   ├── page.tsx              Prima pagină
            │   ├── about/page.tsx        Despre noi
            │   ├── contact/page.tsx      Formular și date de contact
            │   ├── pricing/page.tsx      Prețuri, comisioane, pachete
            │   ├── pay/[deviceId]/page.tsx   Pagina la care duce codul QR de pe aparat: arată
            │   │                         aparatul, prețul, butonul „Plătește"
            │   ├── payment-success/page.tsx  Unde ajunge clientul după o plată reușită
            │   └── payment-fail/page.tsx     Unde ajunge după o plată eșuată sau anulată
            │
            ├── (auth)/         Pagini pentru cine nu e logat
            │   ├── layout.tsx            Cadru simplu, fără meniu
            │   ├── login/page.tsx
            │   ├── register/page.tsx
            │   └── forgot-password/page.tsx
                   route.ts
            │
            └── (dashboard)/    Zona privată
                ├── layout.tsx            Meniu lateral + verificare că ești logat + MqttProvider
                └── dashboard/
                    ├── page.tsx          Prezentare: aparate online, vânzări, alerte
                    ├── devices/
                    │   ├── page.tsx              Lista aparatelor
                    │   └── [deviceId]/page.tsx   Un aparat: date live, istoric, setări, cod QR
                    ├── alerts/page.tsx           Alertele (temperatură, ușă, stoc)
                    ├── profile/page.tsx          Contul tău: nume, parolă, limbă
                    ├── settings/page.tsx         Setări generale ale contului/organizației
                    ├── billing/
                    │   ├── page.tsx              Încasări, comisioane, istoric plăți
                    │   └── viva-setup/page.tsx   Conectarea contului tău Viva (aici încep banii)
                    └── users/
                        ├── page.tsx              Lista utilizatorilor (doar admin)
                        └── [id]/page.tsx         Un utilizator: rol, aparate alocate