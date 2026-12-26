import Link from 'next/link';

// 직접 그린 안내 캐릭터. SVG라 그림 파일을 따로 내려받지 않고, 어느 크기에서도 선명하다.
// 말풍선에는 사용법만 넣는다. 약이나 건강에 대한 말은 전문가의 조언처럼 보일 수 있어 넣지 않는다.
const LINE = '#2B2B2B';
const stroke = { stroke: LINE, strokeWidth: 3, strokeLinecap: 'round', strokeLinejoin: 'round' };

const PHARMACIST_FACES = {
  smile: (
    <g {...stroke}>
      <ellipse cx="-20" cy="14" rx="6" ry="9" fill={LINE} stroke="none" />
      <ellipse cx="20" cy="14" rx="6" ry="9" fill={LINE} stroke="none" />
      <circle cx="-18" cy="10" r="2.6" fill="#fff" stroke="none" />
      <circle cx="22" cy="10" r="2.6" fill="#fff" stroke="none" />
      <path d="M-28-1Q-20-6-12-2M12-2Q20-6 28-1" fill="none" />
      <path d="M-11 33Q0 32 11 33Q8 47 0 47Q-8 47-11 33Z" fill="#D9675C" />
    </g>
  ),
  alert: (
    <g {...stroke}>
      <circle cx="-20" cy="14" r="8" fill={LINE} stroke="none" />
      <circle cx="20" cy="14" r="8" fill={LINE} stroke="none" />
      <circle cx="-17" cy="11" r="3" fill="#fff" stroke="none" />
      <circle cx="23" cy="11" r="3" fill="#fff" stroke="none" />
      <path d="M-29-4Q-20-11-11-8M11-8Q20-11 29-4" fill="none" />
      <ellipse cx="0" cy="40" rx="7" ry="8" fill="#D9675C" />
    </g>
  ),
  happy: (
    <g {...stroke} strokeWidth="4" fill="none">
      <path d="M-29 17Q-20 5-11 17M11 17Q20 5 29 17" />
      <path d="M-13 32Q0 33 13 32Q10 50 0 50Q-10 50-13 32Z" fill="#D9675C" strokeWidth="3" />
    </g>
  ),
};

function Blush({ y = 30, x = 34 }) {
  return (
    <g fill="#FF9C9C" opacity=".7">
      <ellipse cx={-x} cy={y} rx="10" ry="5" />
      <ellipse cx={x} cy={y} rx="10" ry="5" />
    </g>
  );
}

// 머리 그림은 얼굴 가운데가 (0, 0) 근처이고 가로세로 약 ±70 크기다.
function PharmacistHead({ face = 'smile' }) {
  return (
    <g>
      <g {...stroke}>
        <path d="M-70 52C-84 10-76-64 0-66C76-64 84 10 70 52C56 62 40 56 36 46L-36 46C-40 56-56 62-70 52Z" fill="#6B4330" />
        <ellipse cx="0" cy="8" rx="56" ry="52" fill="#FFE0C7" />
        <path d="M-58 8C-64-40-34-62 2-62C40-62 66-36 58 8C50-10 34-22 20-34C4-16-26-6-48-8C-52-4-55 2-58 8Z" fill="#6B4330" />
        <g transform="translate(36 -42) rotate(14)">
          <rect x="-12" y="-12" width="24" height="24" rx="7" fill="#1D9E75" />
          <path d="M0-6V6M-6 0H6" stroke="#fff" strokeWidth="4" />
        </g>
      </g>
      <Blush />
      {PHARMACIST_FACES[face]}
    </g>
  );
}

function DoctorHead() {
  return (
    <g {...stroke}>
      <ellipse cx="-55" cy="12" rx="9" ry="12" fill="#FFD7B8" />
      <ellipse cx="55" cy="12" rx="9" ry="12" fill="#FFD7B8" />
      <ellipse cx="0" cy="8" rx="54" ry="53" fill="#FFD7B8" />
      <path d="M-57 6C-72-46-36-68 2-66C34-72 70-44 57 8C52-12 46-20 38-28C12-16-20-18-38-30C-48-20-54-8-57 6Z" fill="#33333F" />
      <circle cx="-21" cy="14" r="16" fill="#fff" fillOpacity=".35" />
      <circle cx="21" cy="14" r="16" fill="#fff" fillOpacity=".35" />
      <path d="M-5 12Q0 8 5 12M-37 12L-52 9M37 12L52 9" fill="none" />
      <path d="M-31-9Q-20-13-11-9M11-9Q20-13 31-9" fill="none" strokeWidth="4" />
      <path d="M-12 38Q0 48 12 38" fill="none" />
      <circle cx="-21" cy="15" r="5" fill={LINE} stroke="none" />
      <circle cx="21" cy="15" r="5" fill={LINE} stroke="none" />
    </g>
  );
}

function MotherHead() {
  return (
    <g>
      <g {...stroke}>
        <path d="M-55 30A19 19 0 0 1-64 0A19 19 0 0 1-55-30A20 20 0 0 1-32-52A20 20 0 0 1 0-60A20 20 0 0 1 32-52A20 20 0 0 1 55-30A19 19 0 0 1 64 0A19 19 0 0 1 55 30A16 16 0 0 1 36 50L-36 50A16 16 0 0 1-55 30Z" fill="#C4C5CF" />
        <ellipse cx="0" cy="10" rx="48" ry="47" fill="#FAD5B8" />
        <path d="M-48 6C-52-32-24-48 0-48C24-48 52-32 48 6A15 15 0 0 1 36-18A15 15 0 0 1 13-25A15 15 0 0 1-13-25A15 15 0 0 1-36-18A15 15 0 0 1-48 6Z" fill="#C4C5CF" />
        <path d="M-28 15Q-19 7-10 15M10 15Q19 7 28 15" fill="none" />
        <path d="M-11 35Q0 44 11 35" fill="none" />
        <path d="M-34 14L-39 12M34 14L39 12M-19 31Q-22 36-20 40M19 31Q22 36 20 40" fill="none" strokeWidth="2" />
      </g>
      <Blush y={28} x={30} />
    </g>
  );
}

const HEADS = { pharmacist: PharmacistHead, doctor: DoctorHead, mother: MotherHead };

// 이용 방법 4컷의 장면
const SCENES = {
  signup: (
    <>
      <g transform="translate(92 66) scale(.82)"><PharmacistHead /></g>
      <g {...stroke} transform="translate(148 98) rotate(8)">
        <rect x="-26" y="-18" width="52" height="36" rx="5" fill="#FFF4D6" />
        <path d="M-26-14L0 5L26-14" fill="none" />
      </g>
    </>
  ),
  parent: <g transform="translate(100 66) scale(.88)"><MotherHead /></g>,
  record: (
    <>
      <g transform="translate(58 68) scale(.72)"><PharmacistHead /></g>
      <g transform="translate(144 68) scale(.74)"><DoctorHead /></g>
    </>
  ),
  check: (
    <>
      <g transform="translate(86 66) scale(.82)"><PharmacistHead face="happy" /></g>
      <g {...stroke} transform="translate(154 92) rotate(-7)">
        <rect x="-22" y="-28" width="44" height="56" rx="5" fill="#fff" />
        <path d="M-12-12l5 5l9-10M-12 6l5 5l9-10" fill="none" stroke="#1D9E75" strokeWidth="4" />
      </g>
    </>
  ),
};

export function Scene({ name }) {
  return (
    <svg viewBox="0 0 200 124" aria-hidden="true" focusable="false">
      {SCENES[name]}
    </svg>
  );
}

// 기록이 하나도 없는 화면에 쓰는 안내.
export function EmptyGuide({ who = 'pharmacist', title, children, action }) {
  const Head = HEADS[who];
  return (
    <div className="empty-guide">
      <svg width="112" height="104" viewBox="-78 -72 156 140" aria-hidden="true" focusable="false">
        <Head />
      </svg>
      <div className="speech speech-up">
        <h2>{title}</h2>
        <p>{children}</p>
      </div>
      {action && <Link href={action.href} className="empty-guide-action">{action.label}</Link>}
    </div>
  );
}
