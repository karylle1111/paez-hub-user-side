# PAEZ Hub in VS Code

## Run the preview

1. Extract the ZIP and open the folder containing dev.cjs in VS Code.
2. Open Terminal > New Terminal. Use Node.js 22 or newer.
3. Run node dev.cjs and open the printed URL, normally http://127.0.0.1:3000.
4. Leave the terminal running while you edit. Press Ctrl+C when you're done.

The project bundles React, Babel, and Tailwind. You can start the preview without npm install or Vite.

## Test the signed-in portals

Stop any running preview, then run `node dev.cjs --test-accounts` and open <http://127.0.0.1:3000>. Choose **Staff sign-in** to select Admin or Superadmin. Use the regular sign-in form. The demo buttons are also available on the same preview.

| Portal | Email | Password |
| --- | --- | --- |
| Student | `paez.hub.preview+student@gmail.com` | `PaezTest!2026` |
| Admin | `paez.hub.preview+admin@gmail.com` | `PaezTest!2026` |
| Superadmin | `paez.hub.preview+superadmin@gmail.com` | `PaezTest!2026` |

All three accounts share the same empty workspace within the browser tab. Reloading restores the placeholder accounts and clears the records created in that session. These accounts are enabled only when the preview starts with `--test-accounts`.

## Edit the project

| File | What to edit |
| --- | --- |
| tailwind.css | Tailwind utilities grouped with @apply, fonts, gradients, layout, and visual states |
| src/screens/264-16.jsx | Login layout and text |
| src/screens/264-257.jsx | Student dashboard layout and text |
| src/screens/ | Other React screen and dialog layouts |
| src/portal.jsx | Button behavior, forms, and shared UI |
| src/design-data.js | Prototype click destinations |
| src/frames.json | List of screens and their Figma IDs |
| assets/ | Local images and fonts |

To change a design detail, find the element in its .jsx file, copy its className, then search for the matching selector in tailwind.css. For example, the login header is .screen-264-16-header. Save your change and the preview reloads. The demo returns to Login after a reload.

dev.cjs compiles both JSX and Tailwind when the preview starts or the source changes. tailwind-compiler.cjs connects that server to the bundled Tailwind compiler. The server sends compiled CSS to the browser through the stylesheet link in index.html. Edit the source tailwind.css in VS Code.

Signed-in workspaces start without sample classes, materials, assessments, or infrastructure records. Use **Open student demo** or **Open demo workspace** on the appropriate sign-in page to explore sample data. Demo activity stays separate from signed-in records. The Student sample exam displays its four-digit PIN on the instructions screen. A staff invite created in the Superadmin demo can still be redeemed from the regular staff sign-in page.

PAEZ Hub can be installed from supported browsers on localhost or HTTPS. After the first online load, the app interface can open offline. Preview accounts, enrollment, uploaded files, assessments, and sync records are stored in memory and reset on reload. Email verification displays a local preview code. Live email delivery, persistent accounts and records, and school Hub synchronization require a backend.
