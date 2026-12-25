/**
 * 0182: the private bucket for WhatsApp attachments. Not public, 25 MB, office reads only; no browser
 * session can add, change or remove a file (the webhook writes with the service role).
 * Run: node --test tests/pglite/whatsapp-media.test.mjs
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { freshDb, prepareSql } from './harness.mjs';

const FILE = '0182_whatsapp_media.sql';
const SQL = prepareSql(readFileSync(new URL(`../../supabase/migrations/${FILE}`, import.meta.url), 'utf8'));
const PATH = '6f1c1a52-0000-4000-8000-000000000000/6f1c1a52-0000-4000-8000-000000000001.jpg';

/** Run `fn` as a signed-in CRM user with this role (or as anon), then return to the service role. */
async function as(db, role, fn) {
  const claims = role === 'anon' ? '{"role":"anon"}' : JSON.stringify({ role: 'authenticated', sub: '11111111-1111-4111-8111-111111111111', app_metadata: { role } });
  await db.pg.exec(`set role ${role === 'anon' ? 'anon' : 'authenticated'}; select set_config('request.jwt.claims', '${claims}', false);`);
  try {
    return await fn();
  } finally {
    await db.pg.exec(`reset role; set role service_role; select set_config('request.jwt.claims', '{"role":"service_role"}', false);`);
  }
}
const asSuperuser = async (db, text) => {
  await db.pg.exec(`reset role;`);
  try {
    await db.pg.exec(text);
  } finally {
    await db.pg.exec(`set role service_role; select set_config('request.jwt.claims', '{"role":"service_role"}', false);`);
  }
};

test('the bucket is private with a 25 MB cap, and a second run keeps it that way', async () => {
  const db = await freshDb({ plus: [FILE] });
  try {
    const bucket = async () => (await db.sql(`select id, public, file_size_limit, allowed_mime_types from storage.buckets where id = 'whatsapp-media'`))[0];
    assert.deepEqual(await bucket(), { id: 'whatsapp-media', public: false, file_size_limit: 26214400, allowed_mime_types: null });

    /* Somebody flips it to public by hand: the migration puts it back. */
    await db.sql(`update storage.buckets set public = true, file_size_limit = 1 where id = 'whatsapp-media'`);
    await asSuperuser(db, SQL);
    await asSuperuser(db, SQL);
    assert.deepEqual(await bucket(), { id: 'whatsapp-media', public: false, file_size_limit: 26214400, allowed_mime_types: null });

    const policies = await db.sql(`select policyname, cmd, roles::text from pg_policies where schemaname = 'storage' and tablename = 'objects' and policyname like 'whatsapp_media%'`);
    assert.deepEqual(policies, [{ policyname: 'whatsapp_media_office_read', cmd: 'SELECT', roles: '{authenticated}' }]);
  } finally {
    await db.close();
  }
});

test('office reads; a monteur and a visitor see nothing; no session can write, change or delete', async () => {
  const db = await freshDb({ plus: [FILE] });
  try {
    /* The webhook's side: service role. */
    await db.sql(`insert into storage.objects (bucket_id, name) values ('whatsapp-media', $1)`, [PATH]);
    const mine = `select name from storage.objects where bucket_id = 'whatsapp-media'`;

    for (const role of ['owner', 'kantoor']) {
      await as(db, role, async () => {
        assert.deepEqual(await db.sql(mine), [{ name: PATH }], `${role} reads`);
        await assert.rejects(db.sql(`insert into storage.objects (bucket_id, name) values ('whatsapp-media', 'x/y.jpg')`), /row-level security/);
        assert.equal((await db.sql(`update storage.objects set name = 'moved' where bucket_id = 'whatsapp-media' returning id`)).length, 0, `${role} cannot rename`);
        assert.equal((await db.sql(`delete from storage.objects where bucket_id = 'whatsapp-media' returning id`)).length, 0, `${role} cannot delete`);
      });
    }
    for (const role of ['monteur', 'magazijn', 'inpak']) {
      await as(db, role, async () => {
        assert.deepEqual(await db.sql(mine), [], `${role} sees nothing`);
        await assert.rejects(db.sql(`insert into storage.objects (bucket_id, name) values ('whatsapp-media', 'x/y.jpg')`), /row-level security/);
      });
    }
    await as(db, 'anon', async () => {
      await assert.rejects(db.sql(mine), /permission denied|row-level security/);
    });

    assert.deepEqual(await db.sql(mine), [{ name: PATH }], 'the file is still there, untouched');
  } finally {
    await db.close();
  }
});
