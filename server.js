const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const PORT = process.env.PORT || 10000;

const DATA = path.join(__dirname, "data");
const PUBLIC = path.join(__dirname, "public");

const MEMBERS = path.join(DATA, "members.json");
const ADMIN = path.join(DATA, "admin.json");
const HISTORY = path.join(DATA, "score_history.json");

if (!fs.existsSync(DATA)) {
  fs.mkdirSync(DATA, { recursive: true });
}

if (!fs.existsSync(PUBLIC)) {
  fs.mkdirSync(PUBLIC, { recursive: true });
}

function readJSON(file, fallback) {

  if (!fs.existsSync(file)) {
    fs.writeFileSync(
      file,
      JSON.stringify(fallback, null, 2)
    );

    return fallback;
  }

  try {
    return JSON.parse(
      fs.readFileSync(file, "utf8")
    );
  } catch {
    return fallback;
  }
}

function saveJSON(file, data) {

  fs.writeFileSync(
    file,
    JSON.stringify(data, null, 2)
  );

}

let members = readJSON(MEMBERS, []);
let history = readJSON(HISTORY, []);

let admin = readJSON(
  ADMIN,
  {
    password: "ICEADMIN2026"
  }
);

const sessions = new Set();


function json(res, status, data) {

  res.writeHead(status, {
    "Content-Type":
      "application/json; charset=utf-8"
  });

  res.end(
    JSON.stringify(data)
  );

}


function body(req) {

  return new Promise((resolve,reject)=>{

    let data = "";

    req.on("data",chunk=>{
      data += chunk;
    });

    req.on("end",()=>{

      if(!data){
        resolve({});
        return;
      }

      try{
        resolve(JSON.parse(data));
      }catch{
        reject(
          new Error("JSON ไม่ถูกต้อง")
        );
      }

    });

    req.on("error",reject);

  });

}


function cookies(req){

  const result = {};

  const raw =
    req.headers.cookie || "";

  raw.split(";").forEach(item=>{

    const parts =
      item.trim().split("=");

    if(parts[0]){
      result[parts[0]] =
        decodeURIComponent(
          parts.slice(1).join("=")
        );
    }

  });

  return result;

}


function isAdmin(req){

  const c = cookies(req);

  return (
    c.admin_session &&
    sessions.has(c.admin_session)
  );

}


function addHistory(
  member,
  before,
  after,
  reason
){

  const record = {

    id:
      Date.now() +
      Math.floor(Math.random()*1000),

    memberId:
      member.id,

    memberName:
      member.name,

    change:
      after - before,

    reason:

      reason,

    scoreBefore:
      before,

    scoreAfter:
      after,

    at:
      new Date().toISOString()

  };


  history.unshift(record);

  saveJSON(
    HISTORY,
    history
  );

}


const server =
http.createServer(async(req,res)=>{

try{

const url =
new URL(
req.url,
"http://localhost"
);

const route =
url.pathname;


/* =========================
   MEMBERS
========================= */

if(
req.method==="GET" &&
route==="/api/members"
){

const result =
members
.map(member=>({

...member,

history:
history
.filter(h =>
Number(h.memberId) ===
Number(member.id)
)
.sort((a,b)=>
new Date(b.at) -
new Date(a.at)
)

}))
.sort((a,b)=>
Number(b.score||0) -
Number(a.score||0)
);

json(res,200,result);

return;

}


/* =========================
   HISTORY
========================= */

if(
req.method==="GET" &&
route==="/api/history"
){

let result =
history;

const memberId =
url.searchParams.get(
"memberId"
);

if(memberId){

result =
history.filter(h=>
Number(h.memberId) ===
Number(memberId)
);

}

json(res,200,result);

return;

}


/* =========================
   ME
========================= */

if(
req.method==="GET" &&
route==="/api/me"
){

json(res,200,{
admin:isAdmin(req)
});

return;

}


/* =========================
   LOGIN
========================= */

if(
req.method==="POST" &&
route==="/api/login"
){

const data =
await body(req);


if(
String(data.password) !==
String(admin.password)
){

json(res,401,{
error:
"รหัสแอดมินไม่ถูกต้อง"
});

return;

}


const session =
crypto
.randomBytes(24)
.toString("hex");


sessions.add(session);


res.writeHead(200,{

"Content-Type":
"application/json",

"Set-Cookie":
`admin_session=${session}; HttpOnly; Path=/; SameSite=Lax`

});

res.end(
JSON.stringify({
ok:true
})
);

return;

}


/* =========================
   LOGOUT
========================= */

if(
req.method==="POST" &&
route==="/api/logout"
){

const c =
cookies(req);

if(c.admin_session){

sessions.delete(
c.admin_session
);

}

res.writeHead(200,{

"Content-Type":
"application/json",

"Set-Cookie":
"admin_session=; Max-Age=0; Path=/"

});

res.end(
JSON.stringify({
ok:true
})
);

return;

}


/* =========================
   ADD MEMBER
========================= */

if(
req.method==="POST" &&
route==="/api/members"
){

if(!isAdmin(req)){

json(res,401,{
error:
"กรุณาเข้าสู่ระบบแอดมิน"
});

return;

}


const data =
await body(req);


const name =
String(
data.name || ""
).trim();


let score =
Number(
data.score || 0
);


if(!name){

json(res,400,{
error:
"กรุณาใส่ชื่อสมาชิก"
});

return;

}


if(
Number.isNaN(score)
){

score=0;

}


score =
Math.max(
0,
Math.min(
100,
score
)
);


const member={

id:
Date.now(),

name,

score

};


members.push(member);

saveJSON(
MEMBERS,
members
);


/* ถ้าเริ่มต้นด้วยคะแนน */
if(score>0){

addHistory(
member,
0,
score,
"คะแนนเริ่มต้น"
);

}


json(res,200,member);

return;

}


/* =========================
   UPDATE MEMBER
========================= */

const match =
route.match(
/^\/api\/members\/(\d+)$/
);


if(
match &&
req.method==="PATCH"
){

if(!isAdmin(req)){

json(res,401,{
error:
"กรุณาเข้าสู่ระบบแอดมิน"
});

return;

}


const id =
Number(match[1]);


const member =
members.find(
m =>
Number(m.id)===id
);


if(!member){

json(res,404,{
error:
"ไม่พบสมาชิก"
});

return;

}


const data =
await body(req);


const oldScore =
Number(
member.score || 0
);


let newScore =
Number(
data.score
);


const name =
String(
data.name ||
member.name
).trim();


const reason =
String(
data.reason ||
""
).trim();


if(Number.isNaN(newScore)){

json(res,400,{
error:
"คะแนนไม่ถูกต้อง"
});

return;

}


newScore =
Math.max(
0,
Math.min(
100,
newScore
)
);


if(
newScore !== oldScore &&
!reason
){

json(res,400,{
error:
"กรุณาใส่เหตุผลในการเพิ่มหรือลดคะแนน"
});

return;

}


member.name =
name;


member.score =
newScore;


saveJSON(
MEMBERS,
members
);


if(
newScore !== oldScore
){

addHistory(
member,
oldScore,
newScore,
reason
);

}


json(res,200,{
ok:true,
member
});

return;

}


/* =========================
   DELETE MEMBER
========================= */

if(
match &&
req.method==="DELETE"
){

if(!isAdmin(req)){

json(res,401,{
error:
"กรุณาเข้าสู่ระบบแอดมิน"
});

return;

}


const id =
Number(match[1]);


members =
members.filter(
m =>
Number(m.id)!==id
);


history =
history.filter(
h =>
Number(h.memberId)!==id
);


saveJSON(
MEMBERS,
members
);

saveJSON(
HISTORY,
history
);


json(res,200,{
ok:true
});

return;

}


/* =========================
   CHANGE PASSWORD
========================= */

if(
req.method==="POST" &&
route==="/api/admin/password"
){

if(!isAdmin(req)){

json(res,401,{
error:
"กรุณาเข้าสู่ระบบแอดมิน"
});

return;

}


const data =
await body(req);


const password =
String(
data.password || ""
);


if(
password.length < 6
){

json(res,400,{
error:
"รหัสผ่านต้องมีอย่างน้อย 6 ตัว"
});

return;

}


admin.password =
password;


saveJSON(
ADMIN,
admin
);


json(res,200,{
ok:true
});

return;

}


/* =========================
   STATIC
========================= */

let file =
route === "/"
?
path.join(
PUBLIC,
"index.html"
)
:
path.join(
PUBLIC,
route
);


if(
file.startsWith(PUBLIC) &&
fs.existsSync(file)
){

const ext =
path.extname(file);


const types={

".html":
"text/html; charset=utf-8",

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

".webp":
"image/webp"

};


res.writeHead(200,{
"Content-Type":
types[ext] ||
"application/octet-stream"
});


fs.createReadStream(file)
.pipe(res);

return;

}


res.writeHead(404);

res.end("Not Found");

}

catch(error){

console.error(error);

json(res,500,{
error:
error.message ||
"Server Error"
});

}

});


server.listen(
PORT,
()=>{
console.log(
`ICE CREAM GANG running on port ${PORT}`
);
}
);
