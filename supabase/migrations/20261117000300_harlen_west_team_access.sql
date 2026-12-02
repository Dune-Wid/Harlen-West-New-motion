-- HARLEN WEST: owner-only staff access revocation, without deleting Auth users.
-- This is additive. Run after the base Commerce Release migration.
begin;
create or replace function public.hw_remove_staff_access(p_user uuid)
returns void language plpgsql volatile security definer set search_path='' as $$
declare v_actor uuid := auth.uid(); v_role text;
begin
 if v_actor is null or not exists(
   select 1 from public.staff_members where user_id=v_actor and role='owner'
 ) then raise exception 'Owner role required' using errcode='42501'; end if;
 if p_user is null or p_user=v_actor then
   raise exception 'Cannot remove your own staff access' using errcode='22023'; end if;
 lock table public.staff_members in share row exclusive mode;
 select role into v_role from public.staff_members where user_id=p_user;
 if not found then raise exception 'Staff account not found' using errcode='22023'; end if;
 if v_role='owner' and (select count(*) from public.staff_members where role='owner')<=1 then
   raise exception 'Last owner cannot be removed' using errcode='23514'; end if;
 delete from public.staff_members where user_id=p_user;
end;$$;
revoke all on function public.hw_remove_staff_access(uuid) from public,anon,authenticated;
grant execute on function public.hw_remove_staff_access(uuid) to authenticated;
commit;
