const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || "0.0.0.0";

const DATA_DIR = path.join(__dirname, "data");
const MEMBER_FILE = path.join(DATA_DIR, "members.json");
const ADMIN_FILE = path.join(DATA_DIR, "admin.json");
const HISTORY_FILE = path.join(DATA_DIR, "history.json");

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

function readJSON(file, fallback) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return fallback;
  }
}

function writeJSON(file, data) {
  fs.writeFileSync(file, JSON.stringify(data, null, 2), "utf8");
}

// สร้างไฟล์เริ่มต้น
if (!fs.existsSync(MEMBER_FILE)) {
  writeJSON(MEMBER_FILE, [
    {
      id: 1,
      name: "สมาชิกตัวอย่าง 01",
      score: 100
    },
    {
      id: 2,
      name: "สมาชิกตัวอย่าง 02",
      score: 75
    },
    {
      id: 3,
      name: "สมาชิกตัวอย่าง 03",
      score: 50
    }
  ]);
}

if (!fs.existsSync(ADMIN_FILE)) {
  writeJSON(ADMIN_FILE, {
    password: "ICEADMIN2026"
  });
}

if (!fs.existsSync(HISTORY_FILE)) {
  writeJSON(HISTORY_FILE, []);
}

const sessions = new Map();

function json(res, status, data) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store"
  });

  res.end(JSON.stringify(data));
}

function getBody(req) {
  return new Promise((resolve, reject) => {
    let data = "";

    req.on("data", chunk => {
      data += chunk;

      if (data.length > 1000000) {
        req.destroy();
        reject(new Error("Body too large"));
      }
    });

    req.on("end", () => {
      try {
        resolve(data ? JSON.parse(data) : {});
      } catch {
        reject(new Error("Invalid JSON"));
      }
    });
  });
}

function getToken(req) {
  const cookie = req.headers.cookie || "";
  const match = cookie.match(/sid=([^;]+)/);
  return match ? match[1] : null;
}

function isAdmin(req) {
  const token = getToken(req);

  if (!token) return false;

  const expire = sessions.get(token);

  if (!expire) return false;

  if (Date.now() > expire) {
    sessions.delete(token);
    return false;
  }

  return true;
}

function serveFile(req, res) {
  const url = new URL(req.url, "http://localhost");

  let filename = url.pathname === "/"
    ? "index.html"
    : url.pathname.slice(1);

  const publicDir = path.join(__dirname, "public");
  const filePath = path.join(publicDir, filename);

  if (!filePath.startsWith(publicDir)) {
    return res.writeHead(403).end();
  }

  fs.stat(filePath, (err, stat) => {
    if (err || !stat.isFile()) {
      return res.writeHead(404).end("Not found");
    }

    const ext = path.extname(filePath);

    const types = {
      ".html": "text/html; charset=utf-8",
      ".css": "text/css; charset=utf-8",
      ".js": "application/javascript; charset=utf-8",
      ".png": "image/png",
      ".jpg": "image/jpeg",
      ".jpeg": "image/jpeg",
      ".webp": "image/webp"
    };

    res.writeHead(200, {
      "Content-Type": types[ext] || "application/octet-stream"
    });

    fs.createReadStream(filePath).pipe(res);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");

  try {

    // =========================
    // ดึงสมาชิกทั้งหมด
    // =========================
    if (
      req.method === "GET" &&
      url.pathname === "/api/members"
    ) {
      const members = readJSON(MEMBER_FILE, []);

      members.sort((a, b) => b.score - a.score);

      return json(res, 200, members);
    }

    // =========================
    // Login Admin
    // =========================
    if (
      req.method === "POST" &&
      url.pathname === "/api/login"
    ) {
      const body = await getBody(req);

      const admin = readJSON(ADMIN_FILE, {
        password: "ICEADMIN2026"
      });

      if (String(body.password || "") !== String(admin.password)) {
        return json(res, 401, {
          error: "รหัสแอดมินไม่ถูกต้อง"
        });
      }

      const sid = crypto.randomBytes(24).toString("hex");

      sessions.set(
        sid,
        Date.now() + 24 * 60 * 60 * 1000
      );

      res.setHeader(
        "Set-Cookie",
        `sid=${sid}; HttpOnly; SameSite=Lax; Path=/; Max-Age=86400`
      );

      return json(res, 200, {
        ok: true
      });
    }

    // =========================
    // Logout
    // =========================
    if (
      req.method === "POST" &&
      url.pathname === "/api/logout"
    ) {
      const token = getToken(req);

      if (token) {
        sessions.delete(token);
      }

      res.setHeader(
        "Set-Cookie",
        "sid=; HttpOnly; Path=/; Max-Age=0"
      );

      return json(res, 200, {
        ok: true
      });
    }

    // =========================
    // ตรวจสอบ Admin
    // =========================
    if (
      req.method === "GET" &&
      url.pathname === "/api/me"
    ) {
      return json(res, 200, {
        admin: isAdmin(req)
      });
    }

    // =========================
    // เพิ่มสมาชิก
    // =========================
    if (
      req.method === "POST" &&
      url.pathname === "/api/members"
    ) {
      if (!isAdmin(req)) {
        return json(res, 401, {
          error: "ต้องเป็นแอดมิน"
        });
      }

      const body = await getBody(req);

      const name = String(body.name || "").trim();

      if (!name) {
        return json(res, 400, {
          error: "กรุณาใส่ชื่อสมาชิก"
        });
      }

      let score = Number(body.score || 0);

      score = Math.max(0, Math.min(100, score));

      const members = readJSON(MEMBER_FILE, []);

      members.push({
        id: Date.now(),
        name,
        score
      });

      writeJSON(MEMBER_FILE, members);

      return json(res, 200, {
        ok: true
      });
    }

    // ==================================================
    // แก้ไขสมาชิก
    // ==================================================
    if (
      req.method === "PATCH" &&
      url.pathname.startsWith("/api/members/")
    ) {
      if (!isAdmin(req)) {
        return json(res, 401, {
          error: "ต้องเป็นแอดมิน"
        });
      }

      const id = Number(
        url.pathname.split("/").pop()
      );

      const body = await getBody(req);

      const members = readJSON(MEMBER_FILE, []);

      const member = members.find(
        x => Number(x.id) === id
      );

      if (!member) {
        return json(res, 404, {
          error: "ไม่พบสมาชิก"
        });
      }

      if (body.name !== undefined) {
        member.name = String(body.name).trim();
      }

      if (body.score !== undefined) {
        let newScore = Number(body.score);

        newScore = Math.max(
          0,
          Math.min(100, newScore)
        );

        member.score = newScore;
      }

      writeJSON(MEMBER_FILE, members);

      return json(res, 200, {
        ok: true
      });
    }

    // ==================================================
    // ลบสมาชิก
    // ==================================================
    if (
      req.method === "DELETE" &&
      url.pathname.startsWith("/api/members/")
    ) {
      if (!isAdmin(req)) {
        return json(res, 401, {
          error: "ต้องเป็นแอดมิน"
        });
      }

      const id = Number(
        url.pathname.split("/").pop()
      );

      const members = readJSON(MEMBER_FILE, []);

      writeJSON(
        MEMBER_FILE,
        members.filter(
          x => Number(x.id) !== id
        )
      );

      return json(res, 200, {
        ok: true
      });
    }

    // ==================================================
    // ⭐ หักคะแนน + บันทึกเหตุผล
    // ==================================================
    if (
      req.method === "POST" &&
      url.pathname === "/api/deduct"
    ) {
      if (!isAdmin(req)) {
        return json(res, 401, {
          error: "ต้องเป็นแอดมิน"
        });
      }

      const body = await getBody(req);

      const memberId = Number(body.memberId);
      const amount = Number(body.amount);
      const reason = String(
        body.reason || ""
      ).trim();

      if (!memberId) {
        return json(res, 400, {
          error: "ไม่พบสมาชิก"
        });
      }

      if (!amount || amount <= 0) {
        return json(res, 400, {
          error: "กรุณาระบุจำนวนคะแนนที่ต้องการหัก"
        });
      }

      if (!reason) {
        return json(res, 400, {
          error: "กรุณาระบุเหตุผลการหักคะแนน"
        });
      }

      const members = readJSON(
        MEMBER_FILE,
        []
      );

      const member = members.find(
        x => Number(x.id) === memberId
      );

      if (!member) {
        return json(res, 404, {
          error: "ไม่พบสมาชิก"
        });
      }

      const oldScore = Number(member.score);

      const actualDeduct = Math.min(
        amount,
        oldScore
      );

      const newScore =
        oldScore - actualDeduct;

      member.score = newScore;

      writeJSON(
        MEMBER_FILE,
        members
      );

      // บันทึกประวัติ
      const history = readJSON(
        HISTORY_FILE,
        []
      );

      history.unshift({
        id: Date.now(),
        memberId: member.id,
        memberName: member.name,
        amount: actualDeduct,
        reason,
        oldScore,
        newScore,
        date: new Date().toISOString()
      });

      writeJSON(
        HISTORY_FILE,
        history
      );

      return json(res, 200, {
        ok: true,
        message: "หักคะแนนเรียบร้อย",
        member,
        history: history[0]
      });
    }

    // ==================================================
    // ⭐ เพิ่มคะแนน + บันทึกประวัติ
    // ==================================================
    if (
      req.method === "POST" &&
      url.pathname === "/api/add"
    ) {
      if (!isAdmin(req)) {
        return json(res, 401, {
          error: "ต้องเป็นแอดมิน"
        });
      }

      const body = await getBody(req);

      const memberId = Number(body.memberId);
      const amount = Number(body.amount);
      const reason = String(
        body.reason || "เพิ่มคะแนน"
      ).trim();

      if (!memberId) {
        return json(res, 400, {
          error: "ไม่พบสมาชิก"
        });
      }

      if (!amount || amount <= 0) {
        return json(res, 400, {
          error: "กรุณาระบุจำนวนคะแนน"
        });
      }

      const members = readJSON(
        MEMBER_FILE,
        []
      );

      const member = members.find(
        x => Number(x.id) === memberId
      );

      if (!member) {
        return json(res, 404, {
          error: "ไม่พบสมาชิก"
        });
      }

      const oldScore = Number(member.score);

      const actualAdd = Math.min(
        amount,
        100 - oldScore
      );

      member.score =
        oldScore + actualAdd;

      writeJSON(
        MEMBER_FILE,
        members
      );

      const history = readJSON(
        HISTORY_FILE,
        []
      );

      history.unshift({
        id: Date.now(),
        memberId: member.id,
        memberName: member.name,
        amount: actualAdd,
        reason,
        oldScore,
        newScore: member.score,
        type: "add",
        date: new Date().toISOString()
      });

      writeJSON(
        HISTORY_FILE,
        history
      );

      return json(res, 200, {
        ok: true,
        member
      });
    }

    // ==================================================
    // ⭐ ดูประวัติของสมาชิก
    // ==================================================
    if (
      req.method === "GET" &&
      url.pathname.startsWith(
        "/api/history/"
      )
    ) {
      const memberId = Number(
        url.pathname.split("/").pop()
      );

      const history = readJSON(
        HISTORY_FILE,
        []
      );

      const result = history.filter(
        x => Number(x.memberId) === memberId
      );

      return json(res, 200, result);
    }

    // ==================================================
    // ดูประวัติทั้งหมด แอดมินเท่านั้น
    // ==================================================
    if (
      req.method === "GET" &&
      url.pathname === "/api/history"
    ) {
      if (!isAdmin(req)) {
        return json(res, 401, {
          error: "ต้องเป็นแอดมิน"
        });
      }

      return json(
        res,
        200,
        readJSON(HISTORY_FILE, [])
      );
    }

    // ==================================================
    // เปลี่ยนรหัสแอดมิน
    // ==================================================
    if (
      req.method === "POST" &&
      url.pathname === "/api/admin/password"
    ) {
      if (!isAdmin(req)) {
        return json(res, 401, {
          error: "ต้องเป็นแอดมิน"
        });
      }

      const body = await getBody(req);

      const password =
        String(body.password || "");

      if (password.length < 6) {
        return json(res, 400, {
          error:
            "รหัสต้องมีอย่างน้อย 6 ตัว"
        });
      }

      writeJSON(
        ADMIN_FILE,
        {
          password
        }
      );

      return json(res, 200, {
        ok: true
      });
    }

    // =========================
    // หน้าเว็บ
    // =========================
    serveFile(req, res);

  } catch (error) {
    console.error(error);

    return json(res, 500, {
      error: "Server error"
    });
  }
});

server.listen(
  PORT,
  HOST,
  () => {
    console.log(
      `ICE CREAM GANG server running on port ${PORT}`
    );
  }
);
