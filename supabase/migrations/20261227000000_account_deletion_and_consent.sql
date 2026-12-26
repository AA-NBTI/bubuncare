-- 부분케어: 회원 탈퇴와 돌봄 대상 동의 기록
--
-- 적용: npm run db:check 로 미리 본 뒤 npm run db:push. 화면 코드를 공개하기 전에 먼저 적용해야 한다.
-- 여러 번 실행해도 결과가 같고, 적용할 때는 저장된 행을 지우거나 바꾸지 않는다.

begin;

alter table public.care_profiles add column if not exists consented_at timestamptz;

-- 로그인한 회원이 자기 계정과 기록만 지운다.
-- 예전에 만든 테이블에는 연쇄 삭제 설정이 없을 수 있어 직접 지운다.
create or replace function public.delete_own_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare uid uuid := auth.uid();
begin
  if uid is null then
    raise exception 'not authenticated';
  end if;
  delete from public.medications where profile_id in (select id from public.care_profiles where child_user_id = uid);
  delete from public.hospital_cards where profile_id in (select id from public.care_profiles where child_user_id = uid);
  delete from public.care_profiles where child_user_id = uid;
  delete from public.guardian_profiles where user_id = uid;
  delete from auth.users where id = uid;
end $$;

revoke all on function public.delete_own_account() from public, anon;
grant execute on function public.delete_own_account() to authenticated;

commit;
