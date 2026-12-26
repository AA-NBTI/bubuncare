const PROTECTED_PATHS = /^\/(dashboard|profile|guardian|medications)(\/|$)/;
const DEMO_FORMS = /^\/(profile\/new|guardian\/edit|profile\/[^/]+\/edit)$/;

// 데모 데이터만 다루는 화면. DB를 읽거나 쓰지 않으므로 로그인 없이 열 수 있다.
export function isDemoPage(pathname, searchParams) {
  if (pathname === '/profile/demo-id/edit') return true;
  return searchParams.get('demo') === 'true' && DEMO_FORMS.test(pathname);
}

export function requiresLogin(pathname, searchParams) {
  return PROTECTED_PATHS.test(pathname) && !isDemoPage(pathname, searchParams);
}

// 로그인 후 이동할 주소. 외부 사이트로 보내는 값(//evil.com 등)은 무시한다.
export function safeNextPath(next) {
  const fallback = '/dashboard';
  if (!next || !next.startsWith('/')) return fallback;
  try {
    const base = 'http://localhost';
    const url = new URL(next, base);
    if (url.origin !== base || url.pathname.startsWith('//')) return fallback;
    return url.pathname + url.search;
  } catch {
    return fallback;
  }
}

// 로그인이나 등록을 마친 뒤 돌아올 주소를 붙인다.
export function withNext(path, next) {
  return next ? `${path}?next=${encodeURIComponent(next)}` : path;
}

// 고른 약을 등록하러 가는 주소. 로그인과 이용자 선택은 도착한 화면에서 처리한다.
export function registerDrugPath(drug) {
  const query = new URLSearchParams({ name: drug.itemName });
  const dosage = drug.useMethodQesitm?.replace(/<[^>]*>?/gm, '').split('.')[0].trim();
  if (dosage) query.set('dosage', dosage.substring(0, 100));
  return `/medications/register?${query}`;
}

const AUTH_MESSAGES = {
  invalid_credentials: '이메일 또는 비밀번호가 올바르지 않습니다.',
  email_not_confirmed: '이메일 인증이 아직 완료되지 않았습니다. 받은 메일의 링크를 눌러 주세요.',
  user_already_exists: '이미 가입된 이메일입니다. 로그인해 주세요.',
  email_exists: '이미 가입된 이메일입니다. 로그인해 주세요.',
  email_address_invalid: '사용할 수 없는 이메일 주소입니다.',
  weak_password: '비밀번호가 너무 단순합니다. 더 길고 복잡하게 입력해 주세요.',
  same_password: '기존과 다른 비밀번호를 입력해 주세요.',
  signup_disabled: '현재 회원가입이 중지되어 있습니다.',
  over_email_send_rate_limit: '메일을 너무 자주 요청했습니다. 잠시 후 다시 시도해 주세요.',
  over_request_rate_limit: '요청이 너무 많습니다. 잠시 후 다시 시도해 주세요.',
};

export function authErrorMessage(error) {
  if (error?.name === 'AuthRetryableFetchError') {
    return '서버에 연결할 수 없습니다. 인터넷 연결을 확인하고 다시 시도해 주세요.';
  }
  return AUTH_MESSAGES[error?.code] || '요청을 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.';
}
