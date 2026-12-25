-- ============================================================================
-- Inbox: foto's, spraakberichten en documenten uit WhatsApp.
--
-- Run after 0105_inbox.sql (0180/0181 are not required). Idempotent. Adds one
-- storage bucket and one policy; no table changes. `inbox_messages.meta` (jsonb,
-- 0105) already holds what the app needs: meta.media = { status, kind, mime,
-- size, filename, caption, path }.
--
-- Private on purpose, and it must stay that way: these are customers' own
-- photos (keys, cars, sometimes a registration certificate) and voice notes.
-- The CRM hands a file out only to a signed-in office user, through
-- /api/admin/inbox/media, as a signed link that expires in minutes. Never a
-- public URL.
--
-- The path is `<thread id>/<message id>.<ext>`: our own ids, nothing of the
-- customer in an object name.
--
-- Writing is done by the webhook with the service role, which bypasses RLS, so
-- there is deliberately no insert/update/delete policy: no browser session can
-- add, replace or remove a file here.
-- ============================================================================

insert into storage.buckets (id, name, public, file_size_limit)
values (
  'whatsapp-media',
  'whatsapp-media',
  false,
  26214400 -- 25 MB, the same cap src/lib/inbox/mediaMeta.ts enforces
)
on conflict (id) do update
  set public = false,
      file_size_limit = excluded.file_size_limit;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'storage' and tablename = 'objects' and policyname = 'whatsapp_media_office_read') then
    create policy whatsapp_media_office_read on storage.objects
      for select to authenticated
      using (
        bucket_id = 'whatsapp-media'
        and public.crm_role() in ('owner', 'kantoor')
      );
  end if;
end
$$;
