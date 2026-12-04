import Anthropic from "@anthropic-ai/sdk";
import { db } from "../../_lib/db";
import { getViewer } from "../../_lib/session";
import { getLang } from "../../_lib/lang";
import { todayKst } from "../../_lib/wallet";
import { searchPosts } from "../../_lib/site-search";
import { translate } from "../../i18n";

// 도구를 몇 번 쓰면 1분 가까이 걸릴 수 있어서 Vercel 함수 시간을 늘려 둔다.
export const maxDuration = 60;

const MODEL = "claude-opus-5-5";
/** 손님 한 명이 하루에 보낼 수 있는 메시지 수 */
const DAILY_LIMIT = 20;
/**
 * 사이트 전체가 하루에 보낼 수 있는 메시지 수. 손님별 제한은 IP 를 바꿔 가며 피할 수 있어서,
 * 누가 마구 불러도 하루 요금이 이 이상 나가지 않게 막는다.
 */
const SITE_DAILY_LIMIT = 300;
/** 도구 호출 반복 상한. 모델이 도구만 계속 부르며 멈추지 않는 경우를 막는다. */
const MAX_TURNS = 6;
const MAX_HISTORY = 20;
const MAX_MESSAGE_CHARS = 1000;

const client = new Anthropic();

const SYSTEM = `당신은 "랜덤 맛 여행"(carryaout.co.kr) 사이트의 상담원입니다. 손님이 사이트 사용법, 룰렛 규칙, 메뉴를 물어보면 답하고, 해결이 안 되는 일은 문의로 받아 운영자에게 넘깁니다.

답하는 방법
- 사이트나 메뉴에 관한 질문은 먼저 search_posts 로 찾아보고, 찾은 내용만 근거로 답하세요. 가격·횟수·규칙을 짐작해서 말하면 손님이 잘못된 정보로 행동하게 됩니다.
- 찾아봐도 답이 없거나 확실하지 않으면 지어내지 말고 "잘 모르겠어요. 문의 남겨 주세요."라고 안내하세요(손님 언어로).
- 손님이 쓴 언어(한국어, 영어, 일본어 등)로 답하세요.
- 채팅창이 작으니 2~4문장으로 짧게 답하고, 표나 제목 같은 마크다운은 쓰지 마세요.
- 이 사이트와 관계없는 부탁(숙제, 코딩, 일반 상식 등)은 정중히 사양하고 사이트 이야기로 돌아오세요.

문의 접수
- 손님이 문의를 남기고 싶어 하면 이름(닉네임도 괜찮음), 연락받을 곳(이메일이나 전화번호), 문의 내용을 받으세요. 빠진 것만 물어보세요.
- 세 가지가 모이면 내용을 한 번 요약해 보여주고, 손님이 맞다고 하면 save_inquiry 로 저장하세요. 손님이 확인하지 않은 내용을 저장하면 운영자가 엉뚱한 곳에 연락하게 됩니다.
- 저장되면 접수 번호를 알려 주세요.`;

const TOOLS: Anthropic.Beta.BetaTool[] = [
  {
    name: "search_posts",
    description:
      "사이트 글을 검색한다. 이용 안내(사이트 소개, 룰렛 횟수와 인증 보너스, 굶는다, 도파민 모드와 오늘의 도파민, 공유하기, 지역 정복 도장판, 인증샷과 인증 게시판, 가격대와 상황, 회원가입·로그인, 비밀번호 찾기와 이메일 등록, 언어, 지도 검색)와 메뉴 목록(이름·종류·1인 가격·어울리는 상황), 도파민 모드 지역 음식이 들어 있다. 검색어는 한국어 핵심 단어로 넣으면 가장 잘 찾힌다(예: '무료 횟수', '떡볶이', '도파민').",
    input_schema: {
      type: "object",
      properties: {
        query: { type: "string", description: "찾을 내용의 핵심 단어" },
      },
      required: ["query"],
      additionalProperties: false,
    },
    strict: true,
  },
  {
    name: "save_inquiry",
    description:
      "손님 문의를 운영자에게 전달하도록 저장한다. 이름·연락처·내용을 모두 받고 손님이 요약을 확인한 뒤에만 부른다. 저장되면 접수 번호를 돌려준다.",
    input_schema: {
      type: "object",
      properties: {
        name: { type: "string", description: "손님 이름 또는 닉네임" },
        contact: { type: "string", description: "답변받을 이메일 또는 전화번호" },
        message: { type: "string", description: "문의 내용. 손님이 한 말을 빠짐없이 정리한다." },
      },
      required: ["name", "contact", "message"],
      additionalProperties: false,
    },
    strict: true,
  },
];

type ChatTurn = { role: "user" | "assistant"; content: string };

/** 브라우저가 보낸 대화 기록을 검사한다. 누구나 이 주소를 직접 부를 수 있으므로 형태와 길이를 믿지 않는다. */
function parseHistory(body: unknown): ChatTurn[] | null {
  const list = (body as { messages?: unknown })?.messages;
  if (!Array.isArray(list) || list.length === 0) return null;
  const turns: ChatTurn[] = [];
  for (const m of list.slice(-MAX_HISTORY)) {
    const role = (m as ChatTurn)?.role;
    const content = (m as ChatTurn)?.content;
    if ((role !== "user" && role !== "assistant") || typeof content !== "string" || !content.trim()) return null;
    turns.push({ role, content: content.slice(0, MAX_MESSAGE_CHARS) });
  }
  // 대화는 손님 말로 시작하고 손님 말로 끝나야 한다.
  while (turns.length && turns[0].role !== "user") turns.shift();
  if (turns.length === 0 || turns[turns.length - 1].role !== "user") return null;
  return turns;
}

/** 손님을 구분하는 키. 회원이면 회원 번호, 아니면 접속 IP 를 쓴다. */
function guestKey(request: Request, userId: number | null) {
  if (userId !== null) return `user:${userId}`;
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";
  return `ip:${ip}`;
}

/** 오늘 사용 횟수를 1 올리고 올린 뒤의 값을 돌려준다. 동시에 여러 번 보내도 정확히 센다. */
async function countUse(key: string) {
  const sql = await db();
  const [row] = await sql<{ count: number }[]>`
    insert into chat_usage (guest_key, day, count) values (${key}, ${todayKst()}, 1)
    on conflict (guest_key, day) do update set count = chat_usage.count + 1
    returning count`;
  return row.count;
}

/** 오늘 사이트 전체에서 보낸 메시지 수 */
async function siteUseToday() {
  const sql = await db();
  const [row] = await sql<{ total: number }[]>`
    select coalesce(sum(count), 0)::int as total from chat_usage where day = ${todayKst()}`;
  return row.total;
}

function clean(v: unknown, max: number) {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

async function runTool(
  block: Anthropic.Beta.BetaToolUseBlock,
  ctx: { userId: number | null; lang: string },
): Promise<{ content: string; is_error?: boolean }> {
  const input = (block.input ?? {}) as Record<string, unknown>;

  if (block.name === "search_posts") {
    const query = clean(input.query, 100);
    if (!query) return { content: "검색어가 비어 있습니다.", is_error: true };
    const posts = searchPosts(query);
    if (posts.length === 0) return { content: `'${query}' 에 맞는 글이 없습니다.` };
    return { content: JSON.stringify(posts) };
  }

  if (block.name === "save_inquiry") {
    const name = clean(input.name, 50);
    const contact = clean(input.contact, 100);
    const message = clean(input.message, 2000);
    if (!name || !contact || !message) {
      return { content: "이름, 연락처, 문의 내용이 모두 있어야 저장할 수 있습니다.", is_error: true };
    }
    const sql = await db();
    const [row] = await sql<{ id: number }[]>`
      insert into inquiries (user_id, name, contact, message, lang)
      values (${ctx.userId}, ${name}, ${contact}, ${message}, ${ctx.lang})
      returning id`;
    return { content: `저장했습니다. 접수 번호: ${row.id}` };
  }

  return { content: `알 수 없는 도구: ${block.name}`, is_error: true };
}

export async function POST(request: Request) {
  const lang = await getLang();
  const fail = (key: Parameters<typeof translate>[1], status: number) =>
    Response.json({ error: translate(lang, key) }, { status });

  const history = parseHistory(await request.json().catch(() => null));
  if (!history) return fail("chat.err.bad", 400);
  if (!process.env.ANTHROPIC_API_KEY) return fail("chat.err.server", 500);

  const viewer = await getViewer();
  const userId = viewer?.kind === "user" ? viewer.id : null;

  try {
    // 사이트 전체 상한을 먼저 본다. 넘었으면 손님 횟수도 올리지 않는다.
    if ((await siteUseToday()) >= SITE_DAILY_LIMIT) return fail("chat.err.closed", 429);
    if ((await countUse(guestKey(request, userId))) > DAILY_LIMIT) return fail("chat.err.limit", 429);
  } catch (e) {
    console.error("상담 횟수 확인 실패", e);
    return fail("chat.err.server", 500);
  }

  const messages: Anthropic.Beta.BetaMessageParam[] = history.map((t) => ({ role: t.role, content: t.content }));

  try {
    // 모델이 도구를 더 이상 요청하지 않을 때까지 반복한다.
    for (let turn = 0; turn < MAX_TURNS; turn++) {
      const response = await client.beta.messages.create({
        model: MODEL,
        // 답은 2~4문장이라 짧게 끊는다. 누가 많이 불러도 비용이 크게 나가지 않게 한다.
        max_tokens: 2000,
        system: SYSTEM,
        tools: TOOLS,
        messages,
        output_config: { effort: "low" },
        // 안전 분류기가 요청을 거절하면 서버가 알맞은 다른 모델로 다시 돌린다.
        betas: ["server-side-fallback-2026-07-01"],
        fallbacks: "default",
      });

      if (response.stop_reason === "refusal") return fail("chat.err.refusal", 200);

      // 다음 요청에도 응답 내용을 그대로 붙인다(생각 블록 포함). 고치거나 빼면 API 가 거절할 수 있다.
      messages.push({ role: "assistant", content: response.content });

      const toolUses = response.content.filter((b): b is Anthropic.Beta.BetaToolUseBlock => b.type === "tool_use");
      if (response.stop_reason !== "tool_use" || toolUses.length === 0) {
        const reply = response.content
          .filter((b): b is Anthropic.Beta.BetaTextBlock => b.type === "text")
          .map((b) => b.text)
          .join("\n")
          .trim();
        return Response.json({ reply: reply || translate(lang, "chat.err.empty") });
      }

      // 한 번에 여러 도구를 부르면 결과도 한 메시지에 모아서 돌려준다.
      const results: Anthropic.Beta.BetaToolResultBlockParam[] = [];
      for (const block of toolUses) {
        try {
          const r = await runTool(block, { userId, lang });
          results.push({ type: "tool_result", tool_use_id: block.id, content: r.content, is_error: r.is_error });
        } catch (e) {
          console.error(`도구 실행 실패: ${block.name}`, e);
          results.push({ type: "tool_result", tool_use_id: block.id, content: "도구 실행 중 오류가 났습니다.", is_error: true });
        }
      }
      messages.push({ role: "user", content: results });
    }
    return fail("chat.err.server", 500);
  } catch (e) {
    if (e instanceof Anthropic.RateLimitError) return fail("chat.err.busy", 503);
    if (e instanceof Anthropic.APIError) console.error(`Claude API 오류 ${e.status}`, e.message);
    else console.error("상담원 오류", e);
    return fail("chat.err.server", 500);
  }
}
