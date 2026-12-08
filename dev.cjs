const fs = require("node:fs");
const http = require("node:http");
const https = require("node:https");
const path = require("node:path");
const vm = require("node:vm");
const { createHash, randomInt, randomUUID } = require("node:crypto");
const { compileTailwind } = require("./tailwind-compiler.cjs");

const backendUrl = new URL(process.env.BACKEND_URL || "https://paezhub-backend-production.up.railway.app");
const root = __dirname;
const withTestAccounts = process.argv.includes("--test-accounts");
const port = Number(process.env.PORT || 3000);
const previewAccounts = withTestAccounts ? Object.fromEntries(["Student", "Admin", "Superadmin"].map(role => {
  const salt = randomUUID();
  return ["paez.hub.preview+" + role.toLowerCase() + "@gmail.com", {
    role,
    name: "Test " + role,
    profile: { first: "Test", middle: "", last: role, suffix: "", sex: "", birthdate: "" },
    user_uuid: randomUUID(),
    salt,
    passwordDigest: createHash("sha256").update(salt + "PaezTest!2026").digest("hex"),
    recovery: [],
  }];
})) : {};
const read = file => fs.readFileSync(path.join(root, file), "utf8");
const babel = vm.createContext({});
vm.runInContext(read("vendor/babel.js"), babel);

function transform(source) {
  return babel.Babel.transform(source, {
    plugins: [["transform-react-jsx", { pragma: "H", pragmaFrag: "React.Fragment" }]],
  }).code;
}

const liveReload = `
  (() => {
    const events = new EventSource("/changes");
    events.addEventListener("reload", () => location.reload());
  })();
`;
const registerWorker = `
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("/service-worker.js").catch(error => console.warn("PAEZ Hub offline setup failed:", error));
    });
  }
`;

function compile() {
  const frames = JSON.parse(read("src/frames.json"));
  const components = frames.map(({ id }) => {
    const filename = "src/screens/" + id.replace(":", "-") + ".jsx";
    const source = read(filename);
    const declaration = source.match(/export default function (\w+)/);
    if (!declaration) throw new Error("Expected a default component in " + filename);
    try {
      const body = transform(source.replace("export default function", "function"));
      return JSON.stringify(id) + ": (() => {\n" + body + "\nreturn " + declaration[1] + ";\n})()";
    } catch (error) {
      throw new Error(filename + ": " + error.message);
    }
  });

  const source = "const previewAccounts = " + JSON.stringify(previewAccounts) + ";\n" +
    read("src/design-data.js") + "\nconst SCREENS = {\n" +
    components.join(",\n") + "\n};\n" + transform(read("src/admin.jsx")) + "\n" +
    transform(read("src/superadmin.jsx")) + "\n" +
    transform(read("src/requirements.jsx")) + "\n" + transform(read("src/portal.jsx")) + liveReload +
    (withTestAccounts ? "" : registerWorker);
  new vm.Script(source);
  return source;
}

const contentTypes = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg", ".woff2": "font/woff2",
  ".webmanifest": "application/manifest+json",
};
const files = ["/", "/index.html", "/app.js", "/tailwind.css", "/manifest.webmanifest", "/vendor/react.js", "/vendor/react-dom.js",
  ...fs.readdirSync(path.join(root, "assets")).filter(name => /^[a-zA-Z0-9_.-]+$/.test(name)).map(name => "/assets/" + name)];
const clients = new Set();
const classCodes = new Set();
const accessCodeExpirations = new Map();

function generatePreviewCode({ kind, subject, grade, end, reserved }) {
  if (kind === "invite") return "PAEZ-" + randomUUID().replaceAll("-", "").slice(0, 16).toUpperCase();
  if (kind === "class") {
    if (typeof subject !== "string" || !subject.trim() || !["Grade 11", "Grade 12"].includes(grade)) return null;
    const prefix = subject.normalize("NFD").toUpperCase().replace(/[^A-Z]/g, "").slice(0, 3).padEnd(3, "X") + grade.slice(-2) + "-";
    const alphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
    const size = alphabet.length;
    const capacity = size ** 3;
    const start = randomInt(capacity);
    for (let offset = 0; offset < capacity; offset++) {
      const number = (start + offset) % capacity;
      const code = prefix + alphabet[Math.floor(number / size ** 2)] + alphabet[Math.floor(number / size) % size] + alphabet[number % size];
      if (!classCodes.has(code)) {
        classCodes.add(code);
        return code;
      }
    }
  }
  if (["pin", "makeup"].includes(kind) && Number.isFinite(end) && end > Date.now()) {
    const now = Date.now();
    const start = randomInt(10000);
    for (let offset = 0; offset < 10000; offset++) {
      const code = String((start + offset) % 10000).padStart(4, "0");
      if (code !== reserved && (accessCodeExpirations.get(code) || 0) <= now) {
        accessCodeExpirations.set(code, end);
        return code;
      }
    }
  }
  return null;
}

async function sendPreviewCode(request, response) {
  if (request.method !== "POST" || request.headers["content-type"] !== "application/json") {
    response.writeHead(405, { Allow: "POST" }).end();
    return;
  }
  try {
    request.setEncoding("utf8");
    let body = "";
    for await (const chunk of request) {
      body += chunk;
      if (body.length > 4096) {
        response.writeHead(413).end();
        return;
      }
    }
    const code = generatePreviewCode(JSON.parse(body));
    response.writeHead(code ? 200 : 422, { "Content-Type": "application/json", "Cache-Control": "no-store" })
      .end(JSON.stringify({ code }));
  } catch {
    response.writeHead(400).end();
  }
}

let bundle;
let compileError;
function rebuild() {
  try {
    bundle = compile();
    compileError = undefined;
    console.log("JSX compiled.");
  } catch (error) {
    compileError = error.message;
    console.error(compileError);
  }
}

let css;
let cssError;
async function rebuildStyles() {
  try {
    css = await compileTailwind(read("tailwind.css"));
    cssError = undefined;
    console.log("Tailwind compiled.");
  } catch (error) {
    cssError = "tailwind.css: " + error.message;
    console.error(cssError);
  }
}

let rebuildTimer;
let rebuildQueue = Promise.resolve();
function queueRebuild() {
  clearTimeout(rebuildTimer);
  rebuildTimer = setTimeout(() => {
    rebuildQueue = rebuildQueue.then(async () => {
      rebuild();
      await rebuildStyles();
      for (const response of clients) response.write("event: reload\ndata: changed\n\n");
    });
  }, 120);
}
fs.watch(path.join(root, "src"), { recursive: true }, queueRebuild);
fs.watch(root, (_event, name) => {
  if (name === "dev.cjs") {
    console.log("dev.cjs changed. Restart the preview server to apply build changes.");
    return;
  }
  if (name === "index.html" || name === "tailwind.css") queueRebuild();
});

const server = http.createServer((request, response) => {
  const pathname = new URL(request.url, "http://127.0.0.1").pathname;
  const authEndpoints = {
    "/api/assessments/accept-recovery": "/accept_answer_recovery.php",
    "/api/assessments/reject-recovery": "/reject_answer_recovery.php",
    "/api/assessments/recovery-requests": "/list_answer_recovery_requests.php",
    "/api/assessments/attempt": "/get_student_attempt.php",
    "/api/assessments/request-recovery": "/request_answer_recovery.php",
    "/api/assessments/result": "/student_assessment_result.php",
    "/api/assessments/generate-pin": "/generate_assessment_pin.php",
    "/api/assessments/submit": "/submit_assessment.php",
    "/api/assessments/save-answer": "/save_attempt_answer.php",
    "/api/assessments/visibility": "/record_assessment_visibility.php",
    "/api/assessments/visibility-list": "/list_assessment_visibility.php",
    "/api/assessments/monitor": "/monitor_assessment_students.php",
    "/api/assessments/unlock": "/unlock_assessment_attempt.php",
    "/api/assessments/lock-notifications": "/list_assessment_lock_notifications.php",
    "/api/assessments/close": "/close_assessment.php",
    "/api/assessments/reopen": "/reopen_assessment.php",
    "/api/assessments/release-scores": "/release_assessment_scores.php",
    "/api/assessments/records": "/list_assessment_records.php",
    "/api/assessments/submission": "/get_assessment_submission.php",
    "/api/assessments/request-exemption": "/request_assessment_exemption.php",
    "/api/assessments/exemption-requests": "/list_assessment_exemption_requests.php",
    "/api/assessments/exemption-file": "/assessment_exemption_file.php",
    "/api/assessments/reject-exemption": "/reject_assessment_exemption.php",
    "/api/assessments/generate-exemption-token": "/generate_assessment_exemption_token.php",
    "/api/assessments/start": "/start_assessment.php",
    "/api/assessments/student": "/list_student_assessments.php",
    "/api/assessments/publish": "/publish_assessment.php",
    "/api/assessments/save-draft": "/save_assessment_draft.php",
    "/api/assessments/list": "/list_assessments.php",
    "/api/modules/visibility": "/set_module_visibility.php",
    "/api/modules/file": "/module_file.php",
    "/api/modules/list": "/list_modules.php",
    "/api/modules/upload": "/upload_module.php",
    "/api/classes/students": "/class_students.php",
    "/api/classes/remove-student": "/remove_class_student.php",
    "/api/classes/join": "/join_class.php",
    "/api/classes/student": "/list_student_classes.php",
    "/api/classes/archive": "/set_class_archive.php",
    "/api/strands/list": "/list_strands.php",
    "/api/strands/manage": "/manage_strands.php",
    "/api/strands/save": "/save_strand.php",
    "/api/sections/manage": "/manage_sections.php",
    "/api/sections/save": "/save_section.php",
    "/api/sections/options": "/section_options.php",
    "/api/advisory/classes": "/advisory_classes.php",
    "/api/advisory/approve": "/approve_section_students.php",
    "/api/account/section-status": "/student_section_status.php",
    "/api/classes/list": "/list_classes.php",
    "/api/classes/create": "/create_class.php",
    "/api/auth/login": "/login.php",
    "/api/auth/session": "/session.php",
    "/api/account/profile": "/update_profile.php",
    "/api/account/academic": "/update_academic_details.php",
    "/api/account/academic-options": "/student_academic_options.php",
    "/api/account/change-password": "/change_password.php",
    "/api/account/security-questions": "/account_security_questions.php",
    "/api/notifications/state": "/notification_state.php",
    "/api/support/reports": "/support_reports.php",
    "/api/staff/invitations/create": "/create_staff_invitation.php",
    "/api/staff/invitations/accept": "/staff_invitation.php",
    "/api/accounts/list": "/list_accounts.php",
    "/api/accounts/suspension": "/set_account_suspension.php",
    "/api/accounts/deletion": "/set_account_deletion.php",
    "/api/accounts/demote": "/demote_account.php",
    "/api/accounts/activity": "/list_account_activity.php",
    "/api/superadmin/overview": "/superadmin_overview.php",
    "/api/superadmin/system-status": "/system_status.php",
    "/api/superadmin/backups": "/backup_jobs.php",
    "/api/superadmin/backups/download": "/backup_download.php",
    "/api/superadmin/classes": "/list_superadmin_classes.php",
    "/api/auth/logout": "/logout.php",
    "/api/auth/register": "/register_student.php",
    "/api/auth/recovery-questions": "/recovery_questions.php",
    "/api/auth/reset-password": "/reset_password.php",
  };

  if (authEndpoints[pathname]) {
    const client = backendUrl.protocol === "https:" ? https : http;
    const targetPath = backendUrl.pathname.replace(/\/$/, "") +
      authEndpoints[pathname] +
      new URL(request.url, "http://127.0.0.1").search;
    const headers = { ...request.headers, host: backendUrl.host };
    delete headers["accept-encoding"];

    const backendRequest = client.request({
      protocol: backendUrl.protocol,
      hostname: backendUrl.hostname,
      port: backendUrl.port || (backendUrl.protocol === "https:" ? 443 : 80),
      path: targetPath,
      method: request.method,
      headers,
    }, backendResponse => {
      response.writeHead(backendResponse.statusCode, backendResponse.headers);
      backendResponse.pipe(response);
    });

    backendRequest.on("error", () => {
      if (!response.headersSent) {
        response.writeHead(502, { "Content-Type": "application/json" });
      }
      response.end(JSON.stringify({ error: "PHP server is unavailable." }));
    });

    request.pipe(backendRequest);
    return;
  }
  if (pathname === "/api/preview/codes") {
    void sendPreviewCode(request, response);
    return;
  }
  if (pathname === "/changes") {
    response.writeHead(200, {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    });
    response.write(": connected\n\n");
    clients.add(response);
    response.on("close", () => clients.delete(response));
    return;
  }
  if (pathname === "/tailwind.css") {
    response.writeHead(css === undefined ? 500 : 200, {
      "Content-Type": "text/css; charset=utf-8",
      "Cache-Control": "no-store",
    });
    response.end(css || "");
    return;
  }
  if (pathname === "/app.js") {
    response.writeHead(200, { "Content-Type": contentTypes[".js"], "Cache-Control": "no-store" });
    const message = compileError || cssError
      ? "document.getElementById('root').textContent = " +
        JSON.stringify("Check the VS Code terminal for the build error.") + ";" + liveReload
      : bundle;
    response.end(message);
    return;
  }
  if (pathname === "/service-worker.js") {
    if (withTestAccounts) {
      response.writeHead(404).end("Offline installation is unavailable in the test-account preview.");
      return;
    }
    if (!bundle || !css || compileError || cssError) {
      response.writeHead(503).end("PAEZ Hub build unavailable.");
      return;
    }
    const worker = read("service-worker.js");
    const version = createHash("sha256").update(bundle).update(css).update(worker);
    for (const file of files.filter(file => file !== "/" && file !== "/app.js" && file !== "/tailwind.css")) {
      version.update(fs.readFileSync(path.join(root, file.slice(1))));
    }
    response.writeHead(200, { "Content-Type": contentTypes[".js"], "Cache-Control": "no-cache" });
    response.end("const buildVersion = " + JSON.stringify(version.digest("hex")) + ";\nconst appFiles = " + JSON.stringify(files) + ";\n" + worker);
    return;
  }
  const file = pathname === "/" || pathname === "/index.html"
    ? "index.html"
    : pathname === "/manifest.webmanifest" || /^\/(assets|vendor)\/[a-zA-Z0-9_.-]+$/.test(pathname) ? pathname.slice(1) : null;
  if (!file) {
    response.writeHead(404).end("Not found");
    return;
  }
  fs.readFile(path.join(root, file), (error, bytes) => {
    if (error) {
      response.writeHead(404).end("Not found");
      return;
    }
    response.writeHead(200, {
      "Content-Type": contentTypes[path.extname(file)] || "application/octet-stream",
      "Cache-Control": "no-store",
    }).end(bytes);
  });
});

server.on("error", error => {
  console.error(error.code === "EADDRINUSE"
    ? "Port " + port + " is busy. Stop the other server or set PORT before trying again."
    : error.message);
  process.exit(1);
});

rebuild();
rebuildStyles().then(() => {
  server.listen(port, "0.0.0.0", () => console.log("Listening on http://0.0.0.0:" + port));
});