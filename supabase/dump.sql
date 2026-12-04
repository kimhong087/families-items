-- Archive dump made 2026-12-04 15:55 UTC
-- Your schemas, tables, functions, policies, triggers, grants and rows, plus storage bucket settings and policies.
-- No user accounts, no keys, no photo files. Email columns are replaced with placeholders.
begin;
set local check_function_bodies = off;
set local search_path = public, extensions;

create extension if not exists pgcrypto with schema extensions;
create extension if not exists "uuid-ossp" with schema extensions;

CREATE OR REPLACE FUNCTION public.is_reviewer()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select exists (select 1 from public.reviewers where user_id = (select auth.uid()));
$function$
;

CREATE OR REPLACE FUNCTION public.review_entry(entry_id uuid, decision text)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  if not public.is_reviewer() then
    return false;
  end if;
  if decision not in ('published', 'returned') then
    return false;
  end if;
  update public.entries set status = decision
    where id = entry_id and status = 'pending';
  return found;
end;
$function$
;

create table public.entries (
  id uuid default gen_random_uuid() not null,
  created_at timestamp with time zone default now() not null,
  owner uuid not null,
  title text not null,
  khmer_name text not null,
  description text not null,
  place text not null,
  photo_url text,
  contributor text,
  status text default 'pending'::text not null,
  constraint entries_pkey PRIMARY KEY (id)
);

create table public.reviewers (
  user_id uuid not null,
  constraint reviewers_pkey PRIMARY KEY (user_id)
);

insert into public.entries (id, created_at, owner, title, khmer_name, description, place, photo_url, contributor, status) overriding system value select id, created_at, owner, title, khmer_name, description, place, photo_url, contributor, status from json_populate_recordset(null::public.entries, '[{"id":"42654be3-f0f9-4006-bee0-75b66587f156","created_at":"2026-09-25T07:07:37.729849+00:00","owner":"d48534b3-fed5-43bc-a475-060cb5ef4dcc","title":"Dad''s Old Music Player","khmer_name":"ម៉ាញ៉េរបស់ប៉ា","description":"An old music player that belonged to my dad. When I was really young, he would play music on it almost every evening at home. He loved music, and the sound of his favorite songs became a familiar part of my childhood. As I grew older, my dad moved to a different home, but I kept the music player with me. It may not be worth much to other people, but every time I see it, I remember those evenings at home and the music that always filled the room.  ","place":"Phnom Penh","photo_url":"/photos/music.png","contributor":"Kimhab","status":"published"}, 
 {"id":"0938d1a5-cd51-49db-b1fb-47331f5ef621","created_at":"2026-09-25T07:07:37.729849+00:00","owner":"d48534b3-fed5-43bc-a475-060cb5ef4dcc","title":"A Meaningful Coinbox","khmer_name":"ប្រអប់កាក់","description":"A small handwoven coin box that belonged to my grandmother. She had a simple hobby of saving coins in it, putting away a few whenever she had some left over. To other people, it might just look like an ordinary little box, but to our family, it means much more. After she passed away, we kept the box because it reminds us of her and the little habits that made her who she was. We no longer use it to save coins, but we keep it as a small piece of her that remains with us.","place":"Phnom Penh","photo_url":"/photos/coin.png","contributor":"Sun Savuth","status":"published"}, 
 {"id":"cf886b29-f0d3-4992-b4ac-da5b8491d0d6","created_at":"2026-09-25T07:07:37.729849+00:00","owner":"d48534b3-fed5-43bc-a475-060cb5ef4dcc","title":"Carved Wooden Container","khmer_name":"ប្រអប់ឈេីឆ្លាក់","description":"A carved wooden container that belonged to my grandparents. They received it as a gift in the 1980s, and my grandmother used it to store her jewelry and old photographs. Although it is not very old, my grandparent love it so much that they refuse to give to my uncle when he asked them for it","place":"Phnom Penh","photo_url":"/photos/wood-container.avif","contributor":"Prak Sophors","status":"published"}, 
 {"id":"b9b30c1b-ea86-4e50-9d57-9f4a4316dfc9","created_at":"2026-09-25T07:07:37.729849+00:00","owner":"d48534b3-fed5-43bc-a475-060cb5ef4dcc","title":"Grandma''s Hidden Riels","khmer_name":"លុយរៀលរបស់លាកយាយ","description":"Old Cambodian riel notes that belonged to my grandmother. We don''t know exactly how old they are, but some of them appear to be more than 50 years old. After she passed away, our family found the money hidden inside different parts of her old house, including behind wooden walls. We believe she had been secretly saving it without telling the rest of the family. We never found out exactly why she hid the money or what she had planned to use it for. By the time we discovered it, the notes were faded, torn, and worn from years of being kept away.","place":"Prey Veng","photo_url":"/photos/money.jpg","contributor":"Mengheng","status":"published"}, 
 {"id":"9464d1af-b0d3-494e-8d2d-20fb241feb8b","created_at":"2026-09-25T07:07:37.729849+00:00","owner":"d48534b3-fed5-43bc-a475-060cb5ef4dcc","title":"Portrait of a young woman","khmer_name":"អនុស្សាវរីយ៍វ័យក្មេងរបស់លោកយាយ","description":"A painted portrait of my grandmother when she was a young woman in the 1990. The portrait was made shortly after she married my grandfather and was hung above their bed in their first home together. Over the years, they moved the portrait with them to every house they lived in. The frame has become worn with age, but my family has kept it just as it is. Today, it hangs in our home as a reminder of my grandmother''s younger years and the life she and my grandfather built together.","place":"Phnom Penh","photo_url":"/photos/portrait.png","contributor":"Roath Kimhong","status":"published"}, 
 {"id":"90f8c44a-31d5-4ff7-b246-9f5360ed84af","created_at":"2026-09-25T07:07:37.729849+00:00","owner":"d48534b3-fed5-43bc-a475-060cb5ef4dcc","title":"Grandmother''s Krama","khmer_name":"ក្រមារបស់លោកយាយ","description":"A hand-woven krama given to my grandmother as a wedding gift in Battambang in 1968. She carried rice seedlings in it, tied her babies to her back with it, and kept it folded at the foot of her bed until she passed away. The red has faded to pink, but my mother will not let anyone wash it again.","place":"Battambang Province","photo_url":"/photos/krama.jpg","contributor":"Chan Sophea","status":"published"}, 
 {"id":"c66322ab-e110-4892-99f8-9dd24f63faea","created_at":"2026-09-25T07:07:37.729849+00:00","owner":"d48534b3-fed5-43bc-a475-060cb5ef4dcc","title":"Old Clay Cooking Pot","khmer_name":"ក្រឡាម្លូរបស់លោកតា","description":"An old clay cooking pot and charcoal stove from my grandmother’s home in Takeo. She used them to cook rice and soup for the family, especially during family gatherings like Khmer New Year. After years of use, the pot became worn and stained, but it has remained in our family and is still being used today. Now that my grandmother is too old to cook, my mother has taken over and continues to use the same pot, keeping the tradition alive in our family.","place":"Takeo Province","photo_url":"/photos/clay.avif ","contributor":"Nou Vireak","status":"published"}, 
 {"id":"3feac3c3-5c65-46ef-b81e-4bfd6314dd76","created_at":"2026-09-25T07:07:37.729849+00:00","owner":"d48534b3-fed5-43bc-a475-060cb5ef4dcc","title":"Grandmother''s Sampot Hol","khmer_name":"សំពត់ហូលរបស់លោកយាយ","description":"A sampot hol patterned with small stars that my great-grandmother wove herself before khmer rouge, and passed down to my grandmother. It was worn only at Khmer New Year and weddings. The silk still catches the light at certain angles, and my aunt keeps it wrapped in white cloth at the bottom of her wardrobe.","place":"Takeo Province","photo_url":"/photos/sampot-hol.jpg","contributor":"Dith Vannak","status":"published"}, 
 {"id":"88a6017e-dd9d-4a68-89d3-f384ae02eb2f","created_at":"2026-09-25T07:07:37.729849+00:00","owner":"d48534b3-fed5-43bc-a475-060cb5ef4dcc","title":"Grandpa''s Betel Box","khmer_name":"ប្រអប់ម្លូររបស់លេាកតា","description":"A traditional Khmer betel set kept by my grandfather. He used it to prepare betel leaf, areca nut, and lime for his mother. Every morning before starting work, he would carefully prepare it for her to eat. He bought the set at a market in Phnom Penh when he was a young man. After he passed away, my grandmother kept it on the family altar. The lacquer is scratched and the silver decoration has darkened with age, but we have never polished it because the marks remind us of him and the care he showed for his mother.  ","place":"Kampot Province","photo_url":"/photos/betel.jpg","contributor":"Seng Chhaya","status":"published"}, 
 {"id":"85847b81-dbe7-4e75-bdc7-fefb305928d4","created_at":"2026-11-22T14:51:20.516241+00:00","owner":"1e3e74e9-ff7f-40f9-ba31-e3b9bba560ab","title":"krama","khmer_name":"ក្រម៉ា","description":"A krama is a traditional Cambodian woven cloth, usually made of cotton or silk with checked or grid patterns. Deeply rooted in Khmer daily life and history, it serves countless practical uses. People wear it as a scarf, head wrap, or face cover against sun, sweat, and dust. It can also become a belt, towel, baby hammock, or Bokator martial arts gear. In December 2024, UNESCO inscribed cultural practices linked to the krama on its","place":"Banteay Meanchey","photo_url":"https://xoplewpsynxdfktdvhwo.supabase.co/storage/v1/object/public/photos/1e3e74e9-ff7f-40f9-ba31-e3b9bba560ab/17a41ede-8d53-40b1-b555-5d7bd82e4abf.jpg","contributor":"test","status":"returned"}]');

insert into public.reviewers (user_id) overriding system value select user_id from json_populate_recordset(null::public.reviewers, '[{"user_id":"d48534b3-fed5-43bc-a475-060cb5ef4dcc"}]');

alter table public.entries add constraint entries_status_check CHECK ((status = ANY (ARRAY['pending'::text, 'published'::text, 'returned'::text]))) NOT VALID;
alter table public.entries add constraint entries_owner_fkey FOREIGN KEY (owner) REFERENCES auth.users(id) NOT VALID;
alter table public.reviewers add constraint reviewers_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) NOT VALID;

alter table public.entries enable row level security;
alter table public.reviewers enable row level security;

drop policy if exists "anyone can read published entries" on public.entries;
create policy "anyone can read published entries" on public.entries as PERMISSIVE for SELECT to public
  using (((status = 'published'::text) OR (( SELECT auth.uid() AS uid) = owner) OR ( SELECT is_reviewer() AS is_reviewer)));

drop policy if exists "owners add their own entries" on public.entries;
create policy "owners add their own entries" on public.entries as PERMISSIVE for INSERT to authenticated
  with check (((( SELECT auth.uid() AS uid) = owner) AND (status = 'pending'::text)));

drop policy if exists "owners delete their own entries" on public.entries;
create policy "owners delete their own entries" on public.entries as PERMISSIVE for DELETE to public
  using ((auth.uid() = owner));

drop policy if exists "owners edit their own entries" on public.entries;
create policy "owners edit their own entries" on public.entries as PERMISSIVE for UPDATE to authenticated
  using ((( SELECT auth.uid() AS uid) = owner))
  with check (((( SELECT auth.uid() AS uid) = owner) AND ((status = 'pending'::text) OR ( SELECT is_reviewer() AS is_reviewer))));

drop policy if exists "contributors delete their own photos" on storage.objects;
create policy "contributors delete their own photos" on storage.objects as PERMISSIVE for DELETE to authenticated
  using (((bucket_id = 'photos'::text) AND ((storage.foldername(name))[1] = ( SELECT (auth.uid())::text AS uid))));

drop policy if exists "contributors upload into their own folder" on storage.objects;
create policy "contributors upload into their own folder" on storage.objects as PERMISSIVE for INSERT to authenticated
  with check (((bucket_id = 'photos'::text) AND ((storage.foldername(name))[1] = ( SELECT (auth.uid())::text AS uid))));

revoke all on table public.entries from anon, authenticated;
grant delete, insert, maintain, references, select, trigger, truncate, update on table public.entries to anon;
grant delete, insert, maintain, references, select, trigger, truncate, update on table public.entries to authenticated;
revoke all on table public.reviewers from anon, authenticated;
grant delete, insert, maintain, references, select, trigger, truncate, update on table public.reviewers to anon;
grant delete, insert, maintain, references, select, trigger, truncate, update on table public.reviewers to authenticated;

revoke all on function is_reviewer() from public, anon, authenticated;
grant execute on function is_reviewer() to public;
grant execute on function is_reviewer() to anon;
grant execute on function is_reviewer() to authenticated;
revoke all on function review_entry(uuid,text) from public, anon, authenticated;
grant execute on function review_entry(uuid,text) to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values ('photos', 'photos', 't', '5242880', '{image/jpeg,image/png,image/webp}') on conflict (id) do nothing;

commit;