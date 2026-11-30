// 관리자 비밀번호의 해시를 만든다. 나온 값을 Vercel 환경변수 ADMIN_PASSWORD_HASH 에 넣는다.
// 사용법: npm run hash-password  (실행하면 비밀번호를 묻는다)
// 형식은 app/_lib/password.ts 의 hashPassword 와 같다: scrypt$소금$해시
import { randomBytes, scryptSync } from "node:crypto";
import { createInterface } from "node:readline/promises";

const rl = createInterface({ input: process.stdin, output: process.stdout });
const password = (await rl.question("새 관리자 비밀번호: ")).trim();
rl.close();

if (password.length < 12) {
  console.error("12자 이상으로 정해 주세요. 저장소가 공개라 짧은 비밀번호는 해시로도 맞혀 볼 수 있어요.");
  process.exit(1);
}

const salt = randomBytes(16);
const hash = scryptSync(password, salt, 64);
console.log(`\nADMIN_PASSWORD_HASH=scrypt$${salt.toString("hex")}$${hash.toString("hex")}`);
console.log("\n위 값을 Vercel → Settings → Environment Variables 에 넣고 다시 배포하세요.");
