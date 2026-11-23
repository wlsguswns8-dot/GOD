import { InfoPage, infoMetadata } from "../_components/InfoPage";
import { OWNER, OWNER_ADDRESS, OWNER_EMAIL } from "../owner";

export function generateMetadata() {
  return infoMetadata("page.contact", "/contact", "'오늘 저녁 뭐 먹지' 운영자에게 문의하는 방법을 안내합니다.");
}

export default function ContactPage() {
  return (
    <InfoPage
      titleKey="page.contact"
      blocks={[
        {
          p: "사이트 이용 중 불편한 점, 잘못된 메뉴 정보, 게시글 신고, 개인정보 관련 요청, 제휴 제안 등은 아래 방법으로 보내 주세요.",
        },
        { h: "이메일" },
        { p: `${OWNER_EMAIL} (운영자 ${OWNER})` },
        { p: "보통 3일 안에 답장을 드립니다. 회원 관련 문의라면 아이디나 닉네임을 함께 적어 주시면 더 빨리 확인할 수 있습니다." },
        { h: "AI 상담원" },
        {
          p: "화면 오른쪽 아래 💬 버튼을 누르면 AI 상담원과 대화할 수 있습니다. 사용법을 바로 물어볼 수 있고, 이름과 연락처, 문의 내용을 남기면 운영자에게 전달됩니다.",
        },
        { h: "주소" },
        { p: OWNER_ADDRESS },
        {
          tip: "개인정보 열람, 수정, 삭제를 요청하실 때는 가입하신 이메일 주소로 보내 주시면 본인 확인이 쉽습니다.",
        },
      ]}
    />
  );
}
