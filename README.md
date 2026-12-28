# DeutschBus — PWA Offline-First para Estudio Diario de Alemán

Aplicación web progresiva (**installable PWA**, cero dependencias externas) pensada para estudiar alemán **A1.1 → A1.2** sin conexión durante trayectos en autobús en Android.

## Características
- **100% Offline** mediante *Service Worker* (`cache-first`) + `localStorage`.
- **Flujo guiado diario (`Hoy`):** Checklist Wi-Fi → Regla y lectura *i+1* → Ejercicios *Active Recall* con explicación → Pausa para video (3 pasadas) → Bloque PM (*Pushed Output* o *4-3-2*).
- **Motor SRS tipo Anki (`SRS`):** Intervalos `1 → 3 → 7 → 14 → 30 → 60 → 120 días` con re-encolado automático de tarjetas calificadas `1` o `2` dentro de la sesión.
- **3 modos de práctica:** *Cloze (Anki)*, *Ordenar bloques V2/Satzklammer* y *Escribir* con barra **`ä ö ü Ä Ö Ü ß`** y `spellcheck="false"`.
- **Fluidez (`Fluidez`):** Temporizador **4-3-2** (4 → 3 → 2 min) con aviso sonoro/vibración + cuaderno de *Pushed Output*.
- **Progreso y sincronización (`Progreso`):** Seguimiento de las **4 Ramas de Paul Nation** (`195 min × 4 = 780 min`), distribución de etapas SRS, exportación `.txt` / `.json` / `.csv` e importación `.json`.
- **Tema claro/oscuro:** *Papel cálido* (día) y *Noche autobús* (bajo brillo).

## Instalación en Android (Chrome)
1. Abre la URL de **GitHub Pages** una sola vez con Wi-Fi.
2. Pulsa **"Instalar"** (o menú `⋮ → Añadir a pantalla de inicio / Instalar aplicación`).
3. Listo: se abre como app independiente y funciona en modo avión / sin datos móviles.

## Nota de privacidad
Este repositorio contiene únicamente material pedagógico genérico de práctica A1.1→A1.2 (sin datos personales ni claves privadas de exámenes).
