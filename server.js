const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const url = require("url");

const PORT = process.env.PORT || 3000;

const PUBLIC = path.join(__dirname, "public");
const DATA_DIR = path.join(__dirname, "data");

const MEMBERS_FILE = path.join(DATA_DIR, "members.json");
const ADMIN_FILE = path.join(DATA_DIR, "admin.json");

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

if (!fs.existsSync(MEMBERS_FILE)) {
  fs.writeFileSync(
    MEMBERS_FILE,
    JSON.stringify([], null, 2),
    "utf8"
  );
}

if (!fs.existsSync(ADMIN_FILE)) {
  fs.writeFileSync(
    ADMIN_FILE,
    JSON.stringify(
      {
        password: "ICEADMIN2026"
      },
      null,
      2
    ),
    "utf8"
  );
}

const sessions = new Map();


/* =========================
   HELPERS
========================= */

function readJSON(file) {
  try {
    return JSON.parse(
      fs.readFileSync(file, "utf8")
    );
  } catch {
    return [];
  }
}

function writeJSON(file, data) {
  fs.writeFileSync(
    file,
    JSON.stringify(data, null, 2),
    "utf8"
  );
}

function members() {
  let data = readJSON(MEMBERS_FILE);

  if (!Array.isArray(data)) {
    data = [];
  }

  let changed = false;

  data = data.map(m => {

    if (!Array.isArray(m.history)) {
      m.history = [];
      changed = true;
    }

    if (typeof m.score !== "number") {
      m.score = Number(m.score || 0);
      changed = true;
    }

    return m;
  });

  if (changed) {
    writeJSON(MEMBERS_FILE, data);
  }

  return data;
}

function sendJSON(res, status, data) {
  const body = JSON.stringify(data);

  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store"
  });

  res.end(body);
}

function sendText(res, status, text, type = "text/plain") {
  res.writeHead(status, {
    "Content-Type": type + "; charset=utf-8"
  });

  res.end(text);
}

function parseBody(req) {
  return new Promise((resolve, reject) => {

    let body = "";

    req.on("data", chunk => {
      body += chunk;

      if (body.length > 1024 * 1024) {
        reject(new Error("ข้อมูลใหญ่เกินไป"));
        req.destroy();
      }
    });

    req.on("end", () => {

      if (!body) {
        resolve({});
        return;
      }

      try {
        resolve(JSON.parse(body));
      } catch {
        reject(new Error("JSON ไม่ถูกต้อง"));
      }
    });

    req.on("error", reject);
  });
}

function makeId() {
  return Date.now() + "-" + crypto.randomBytes(4).toString("hex");
}

function getCookie(req, name) {

  const cookie = req.headers.cookie || "";

  const parts = cookie.split(";");

  for (const part of parts) {

    const [key, ...value] =
      part.trim().split("=");

    if (key === name) {
      return decodeURIComponent(
        value.join("=")
      );
    }
  }

  return null;
}

function isAdmin(req) {

  const token =
    getCookie(req, "ice_admin");

  if (!token) {
    return false;
  }

  return sessions.has(token);
}


/* =========================
   SERVER
========================= */

const server = http.createServer(
  async (req, res) => {

    try {

      const parsed =
        url.parse(req.url, true);

      const pathname =
        parsed.pathname;

      const method =
        req.method;


      /* =====================
         API: GET MEMBERS
      ===================== */

      if (
        method === "GET" &&
        pathname === "/api/members"
      ) {

        const data = members();

        data.sort(
          (a, b) =>
            Number(b.score || 0) -
            Number(a.score || 0)
        );

        return sendJSON(res, 200, data);
      }


      /* =====================
         API: GET HISTORY
         ของสมาชิกคนเดียว
      ===================== */

      if (
        method === "GET" &&
        pathname.startsWith(
          "/api/history/"
        )
      ) {

        const id =
          decodeURIComponent(
            pathname.replace(
              "/api/history/",
              ""
            )
          );

        const data = members();

        const member =
          data.find(
            m => String(m.id) === String(id)
          );

        if (!member) {
          return sendJSON(
            res,
            404,
            {
              error: "ไม่พบสมาชิก"
            }
          );
        }

        const history =
          Array.isArray(member.history)
            ? member.history
            : [];

        return sendJSON(
          res,
          200,
          history
        );
      }


      /* =====================
         API: GET ALL HISTORY
         ADMIN เท่านั้น
      ===================== */

      if (
        method === "GET" &&
        pathname === "/api/history"
      ) {

        if (!isAdmin(req)) {
          return sendJSON(
            res,
            401,
            {
              error: "ไม่ได้รับอนุญาต"
            }
          );
        }

        const data = members();

        let allHistory = [];

        for (const m of data) {

          const history =
            Array.isArray(m.history)
              ? m.history
              : [];

          for (const h of history) {

            allHistory.push({
              ...h,
              memberId: m.id,
              memberName: m.name
            });

          }
        }

        allHistory.sort(
          (a, b) =>
            new Date(b.date) -
            new Date(a.date)
        );

        return sendJSON(
          res,
          200,
          allHistory
        );
      }


      /* =====================
         LOGIN
      ===================== */

      if (
        method === "POST" &&
        pathname === "/api/login"
      ) {

        const body =
          await parseBody(req);

        const admin =
          readJSON(ADMIN_FILE);

        if (
          body.password !==
          admin.password
        ) {

          return sendJSON(
            res,
            401,
            {
              error:
                "รหัสแอดมินไม่ถูกต้อง"
            }
          );
        }

        const token =
          crypto
            .randomBytes(32)
            .toString("hex");

        sessions.set(
          token,
          {
            created:
              Date.now()
          }
        );

        res.writeHead(200, {
          "Content-Type":
            "application/json; charset=utf-8",

          "Set-Cookie":
            `ice_admin=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax`
        });

        return res.end(
          JSON.stringify({
            ok: true
          })
        );
      }


      /* =====================
         LOGOUT
      ===================== */

      if (
        method === "POST" &&
        pathname === "/api/logout"
      ) {

        const token =
          getCookie(req, "ice_admin");

        if (token) {
          sessions.delete(token);
        }

        res.writeHead(200, {
          "Content-Type":
            "application/json; charset=utf-8",

          "Set-Cookie":
            "ice_admin=; Path=/; Max-Age=0"
        });

        return res.end(
          JSON.stringify({
            ok: true
          })
        );
      }


      /* =====================
         CHECK ADMIN
      ===================== */

      if (
        method === "GET" &&
        pathname === "/api/me"
      ) {

        return sendJSON(
          res,
          200,
          {
            admin: isAdmin(req)
          }
        );
      }


      /* =====================
         ADD MEMBER
      ===================== */

      if (
        method === "POST" &&
        pathname === "/api/members"
      ) {

        if (!isAdmin(req)) {
          return sendJSON(
            res,
            401,
            {
              error:
                "ต้องเข้าสู่ระบบแอดมิน"
            }
          );
        }

        const body =
          await parseBody(req);

        const name =
          String(
            body.name || ""
          ).trim();

        let score =
          Number(body.score || 0);

        if (!name) {
          return sendJSON(
            res,
            400,
            {
              error:
                "กรุณาใส่ชื่อสมาชิก"
            }
          );
        }

        if (!Number.isFinite(score)) {
          score = 0;
        }

        score =
          Math.max(
            0,
            Math.min(100, score)
          );

        const data = members();

        const member = {

          id: makeId(),

          name,

          score,

          history: []

        };

        data.push(member);

        writeJSON(
          MEMBERS_FILE,
          data
        );

        return sendJSON(
          res,
          200,
          member
        );
      }


      /* =====================
         EDIT MEMBER / SCORE
      ===================== */

      if (
        method === "PATCH" &&
        pathname.startsWith(
          "/api/members/"
        )
      ) {

        if (!isAdmin(req)) {
          return sendJSON(
            res,
            401,
            {
              error:
                "ต้องเข้าสู่ระบบแอดมิน"
            }
          );
        }

        const id =
          decodeURIComponent(
            pathname.replace(
              "/api/members/",
              ""
            )
          );

        const body =
          await parseBody(req);

        const data = members();

        const index =
          data.findIndex(
            m =>
              String(m.id) ===
              String(id)
          );

        if (index === -1) {

          return sendJSON(
            res,
            404,
            {
              error:
                "ไม่พบสมาชิก"
            }
          );
        }

        const member =
          data[index];

        const oldScore =
          Number(member.score || 0);

        let newScore =
          Number(
            body.score
          );

        if (!Number.isFinite(newScore)) {
          newScore = oldScore;
        }

        newScore =
          Math.max(
            0,
            Math.min(100, newScore)
          );

        const reason =
          String(
            body.reason || ""
          ).trim();

        const name =
          String(
            body.name ||
            member.name
          ).trim();


        /* =====================
           SCORE CHANGED
        ===================== */

        if (
          newScore !== oldScore
        ) {

          if (!reason) {

            return sendJSON(
              res,
              400,
              {
                error:
                  "กรุณาใส่เหตุผลการเปลี่ยนคะแนน"
              }
            );
          }

          const difference =
            newScore -
            oldScore;

          const historyItem = {

            id: makeId(),

            type:
              difference > 0
                ? "add"
                : "deduct",

            amount:
              Math.abs(
                difference
              ),

            oldScore,

            newScore,

            reason,

            date:
              new Date()
                .toISOString()

          };

          if (
            !Array.isArray(
              member.history
            )
          ) {
            member.history = [];
          }

          member.history.unshift(
            historyItem
          );
        }


        member.name =
          name || member.name;

        member.score =
          newScore;

        data[index] =
          member;

        writeJSON(
          MEMBERS_FILE,
          data
        );

        return sendJSON(
          res,
          200,
          member
        );
      }


      /* =====================
         DELETE MEMBER
      ===================== */

      if (
        method === "DELETE" &&
        pathname.startsWith(
          "/api/members/"
        )
      ) {

        if (!isAdmin(req)) {
          return sendJSON(
            res,
            401,
            {
              error:
                "ต้องเข้าสู่ระบบแอดมิน"
            }
          );
        }

        const id =
          decodeURIComponent(
            pathname.replace(
              "/api/members/",
              ""
            )
          );

        const data =
          members();

        const newData =
          data.filter(
            m =>
              String(m.id) !==
              String(id)
          );

        if (
          newData.length ===
          data.length
        ) {

          return sendJSON(
            res,
            404,
            {
              error:
                "ไม่พบสมาชิก"
            }
          );
        }

        writeJSON(
          MEMBERS_FILE,
          newData
        );

        return sendJSON(
          res,
          200,
          {
            ok: true
          }
        );
      }


      /* =====================
         CHANGE ADMIN PASSWORD
      ===================== */

      if (
        method === "POST" &&
        pathname ===
          "/api/admin/password"
      ) {

        if (!isAdmin(req)) {
          return sendJSON(
            res,
            401,
            {
              error:
                "ต้องเข้าสู่ระบบแอดมิน"
            }
          );
        }

        const body =
          await parseBody(req);

        const password =
          String(
            body.password || ""
          );

        if (
          password.length < 6
        ) {

          return sendJSON(
            res,
            400,
            {
              error:
                "รหัสผ่านต้องมีอย่างน้อย 6 ตัว"
            }
          );
        }

        writeJSON(
          ADMIN_FILE,
          {
            password
          }
        );

        return sendJSON(
          res,
          200,
          {
            ok: true
          }
        );
      }


      /* =====================
         STATIC FILE
      ===================== */

      let filePath;

      if (
        pathname === "/" ||
        pathname === ""
      ) {
        filePath =
          path.join(
            PUBLIC,
            "index.html"
          );
      } else {

        const safePath =
          pathname
            .replace(
              /^\/+/,
              ""
            )
            .replace(
              /\.\./g,
              ""
            );

        filePath =
          path.join(
            PUBLIC,
            safePath
          );
      }


      if (
        fs.existsSync(
          filePath
        ) &&
        fs.statSync(
          filePath
        ).isFile()
      ) {

        const ext =
          path.extname(
            filePath
          ).toLowerCase();

        const types = {

          ".html":
            "text/html",

          ".css":
            "text/css",

          ".js":
            "application/javascript",

          ".json":
            "application/json",

          ".png":
            "image/png",

          ".jpg":
            "image/jpeg",

          ".jpeg":
            "image/jpeg",

          ".svg":
            "image/svg+xml",

          ".ico":
            "image/x-icon"

        };

        return sendText(
          res,
          200,
          fs.readFileSync(
            filePath
          ),
          types[ext] ||
            "application/octet-stream"
        );
      }


      return sendJSON(
        res,
        404,
        {
          error:
            "ไม่พบหน้าเว็บ"
        }
      );

    } catch (err) {

      console.error(err);

      return sendJSON(
        res,
        500,
        {
          error:
            err.message ||
            "Server error"
        }
      );
    }
  }
);


server.listen(
  PORT,
  () => {

    console.log(
      "ICE CREAM GANG server running on port " +
      PORT
    );

  }
);
