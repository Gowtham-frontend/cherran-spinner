create table admin_profiles(id uuid primary key references auth.users on delete cascade,email text,role text not null default 'content' check(role in('super','content','enquiry')),active boolean not null default false,created_at timestamptz default now());
create function has_role(variadic r text[]) returns boolean language sql stable security definer set search_path=public as $$select exists(select 1 from admin_profiles where id=auth.uid() and active and (role='super' or role=any(r)))$$;
create function new_user() returns trigger language plpgsql security definer set search_path=public as $$begin insert into admin_profiles(id,email) values(new.id,new.email);return new;end$$;
create trigger on_user after insert on auth.users for each row execute function new_user();
create table products(id bigint generated always as identity primary key,name text not null,category text not null default 'fibre' check(category in('fibre','special','value')),description text,counts text,image_url text,sort int default 0,published boolean default false,updated_at timestamptz default now());
create table media_gallery(id bigint generated always as identity primary key,type text not null default 'photo' check(type in('photo','video')),title text not null,description text,category text,file_url text,thumb_url text,published boolean default false,created_at timestamptz default now());
create table brochures(id bigint generated always as identity primary key,title text not null,description text,file_url text,cover_url text,published boolean default false,created_at timestamptz default now());
create table website_content(id bigint generated always as identity primary key,key text unique not null,value text,published boolean default false);
create table enquiries(id bigint generated always as identity primary key,name text not null,company text,email text not null,phone text not null,yarn_type text,yarn_count text,quantity numeric,message text,source text,status text not null default 'New' check(status in('New','Pending','Contacted','Follow-up Required','Quotation Sent','Converted','Closed')),follow_up date,created_at timestamptz default now());
create table enquiry_notes(id bigint generated always as identity primary key,enquiry_id bigint references enquiries on delete cascade,note text not null,created_at timestamptz default now());
create table enquiry_status_history(id bigint generated always as identity primary key,enquiry_id bigint references enquiries on delete cascade,status text,changed_by uuid,created_at timestamptz default now());
create function log_status() returns trigger language plpgsql security definer set search_path=public as $$begin if tg_op='INSERT' or new.status<>old.status then insert into enquiry_status_history(enquiry_id,status,changed_by) values(new.id,new.status,auth.uid());end if;return new;end$$;
create trigger hist after insert or update on enquiries for each row execute function log_status();

-- Public form: the only way anonymous visitors can write. Honeypot, validation, rate limits.
create function submit_enquiry(p jsonb) returns void language plpgsql security definer set search_path=public as $$
begin
 if coalesce(p->>'website','')<>'' then return; end if;
 if length(trim(coalesce(p->>'name',''))) not between 2 and 100 or coalesce(p->>'email','') !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' or coalesce(p->>'phone','') !~ '^[0-9+() -]{7,20}$' or length(p::text)>4000 then raise exception 'Please check your details'; end if;
 if (select count(*) from enquiries where email=p->>'email' and created_at>now()-interval '1 hour')>=3 or (select count(*) from enquiries where created_at>now()-interval '10 minutes')>=30 then raise exception 'Too many enquiries, please try later or call us'; end if;
 insert into enquiries(name,company,email,phone,yarn_type,yarn_count,quantity,message,source) values(p->>'name',p->>'company',p->>'email',p->>'phone',p->>'yarn_type',p->>'yarn_count',nullif(p->>'quantity','')::numeric,p->>'message',p->>'source');
end$$;

do $$declare t text;begin
 foreach t in array array['admin_profiles','products','media_gallery','brochures','website_content','enquiries','enquiry_notes','enquiry_status_history'] loop execute format('alter table %I enable row level security',t);end loop;
 foreach t in array array['products','media_gallery','brochures','website_content'] loop
  execute format('create policy pub on %I for select using(published)',t);
  execute format('create policy cms on %I for all using(has_role(''content'')) with check(has_role(''content''))',t);end loop;
 foreach t in array array['enquiries','enquiry_notes','enquiry_status_history'] loop
  execute format('create policy crm on %I for all using(has_role(''enquiry'')) with check(has_role(''enquiry''))',t);end loop;
end$$;
create policy self on admin_profiles for select using(id=auth.uid());
create policy su on admin_profiles for all using(has_role('super')) with check(has_role('super'));

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('media','media',true,52428800,array['image/jpeg','image/png','image/webp','video/mp4','video/webm','application/pdf']);
create policy media_write on storage.objects for insert with check(bucket_id='media' and public.has_role('content'));
create policy media_read on storage.objects for select using(bucket_id='media' and public.has_role('content'));
create policy media_del on storage.objects for delete using(bucket_id='media' and public.has_role('content'));
