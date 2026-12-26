import { useSyncExternalStore } from 'react';

// 찜한 약은 서버로 보내지 않고 이 브라우저에만 저장한다.
const KEY = 'bubuncare:saved-drugs';
const CHANGED = 'saved-drugs-changed';
const EMPTY = [];
let cache = { raw: null, list: EMPTY };

function read() {
  let raw = null;
  try {
    raw = localStorage.getItem(KEY);
    if (raw !== cache.raw) {
      const list = JSON.parse(raw);
      cache = { raw, list: Array.isArray(list) ? list : EMPTY };
    }
  } catch {
    cache = { raw, list: EMPTY };
  }
  return cache.list;
}

function subscribe(onChange) {
  window.addEventListener('storage', onChange);
  window.addEventListener(CHANGED, onChange);
  return () => {
    window.removeEventListener('storage', onChange);
    window.removeEventListener(CHANGED, onChange);
  };
}

export function useSavedDrugs() {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

// 탈퇴할 때 이 브라우저에 남은 목록을 지운다.
export function clearSavedDrugs() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    return;
  }
  window.dispatchEvent(new Event(CHANGED));
}

// 저장에 성공하면 true. 사생활 보호 모드 등에서는 저장이 막힐 수 있다.
export function toggleSavedDrug({ itemName, entpName, reportNo }) {
  const list = read();
  const rest = list.filter((d) => d.itemName !== itemName);
  try {
    localStorage.setItem(KEY, JSON.stringify(rest.length < list.length ? rest : [{ itemName, entpName, reportNo }, ...list]));
  } catch {
    return false;
  }
  window.dispatchEvent(new Event(CHANGED));
  return true;
}
