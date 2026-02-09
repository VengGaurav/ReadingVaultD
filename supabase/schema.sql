-- Book Review & Reading Memories – Supabase schema + RLS
-- Run this in Supabase SQL Editor after creating your project.

-- Profiles (extends auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  avatar_url text,
  genres text[] default '{}',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Reviews (core)
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  book_title text not null,
  author text not null,
  genre text not null,
  book_language text not null default 'english' check (book_language in ('english','hindi','marathi')),
  review_language text not null default 'english' check (review_language in ('english','hindi','marathi')),
  rating int not null check (rating >= 1 and rating <= 5),
  review_text text not null default '',
  memory_notes text,
  review_text_en text,
  review_text_hi text,
  review_text_mr text,
  memory_notes_en text,
  memory_notes_hi text,
  memory_notes_mr text,
  mood text check (mood in ('happy', 'sad', 'mindblown')),
  date_start date,
  date_finish date,
  is_public boolean default false,
  shelf_status text not null default 'completed' check (shelf_status in ('currently_reading', 'completed', 'want_to_read', 'abandoned')),
  life_phase_tags text[] default '{}',
  re_read_notes text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index if not exists idx_reviews_user_id on public.reviews(user_id);
create index if not exists idx_reviews_is_public on public.reviews(is_public) where is_public = true;
create index if not exists idx_reviews_updated_at on public.reviews(updated_at desc);
create index if not exists idx_reviews_shelf on public.reviews(user_id, shelf_status);
create index if not exists idx_reviews_mood on public.reviews(user_id, mood) where mood is not null;
create index if not exists idx_reviews_date_finish on public.reviews(user_id, date_finish desc);

-- Quotes (highlights)
create table if not exists public.quotes (
  id uuid primary key default gen_random_uuid(),
  review_id uuid not null references public.reviews(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  quote_text text not null,
  created_at timestamptz default now()
);

create index if not exists idx_quotes_review_id on public.quotes(review_id);

-- Collections
create table if not exists public.collections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  slug text not null,
  created_at timestamptz default now(),
  unique(user_id, slug)
);

create table if not exists public.collection_reviews (
  collection_id uuid references public.collections(id) on delete cascade,
  review_id uuid references public.reviews(id) on delete cascade,
  created_at timestamptz default now(),
  primary key (collection_id, review_id)
);

-- Public interactions (for public reviews only)
create table if not exists public.public_likes (
  id uuid primary key default gen_random_uuid(),
  review_id uuid not null references public.reviews(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  created_at timestamptz default now(),
  unique(review_id, user_id)
);

create table if not exists public.public_bookmarks (
  id uuid primary key default gen_random_uuid(),
  review_id uuid not null references public.reviews(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  created_at timestamptz default now(),
  unique(review_id, user_id)
);

-- Trigger: update profiles.updated_at
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists profiles_updated_at on public.profiles;
create trigger profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists reviews_updated_at on public.reviews;
create trigger reviews_updated_at before update on public.reviews
  for each row execute function public.set_updated_at();

-- Create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url, genres)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'avatar_url',
    case
      when jsonb_typeof(new.raw_user_meta_data->'genres') = 'array'
      then (select array_agg(x) from jsonb_array_elements_text(new.raw_user_meta_data->'genres') as x)
      else '{}'
    end
  );
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- RLS
alter table public.profiles enable row level security;
alter table public.reviews enable row level security;
alter table public.quotes enable row level security;
alter table public.collections enable row level security;
alter table public.collection_reviews enable row level security;
alter table public.public_likes enable row level security;
alter table public.public_bookmarks enable row level security;

-- Profiles: own row only
create policy "Users can view own profile" on public.profiles for select using (auth.uid() = id);
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id);

-- Reviews: owner sees all; others see only public
create policy "Users can view own reviews" on public.reviews for select using (auth.uid() = user_id);
create policy "Anyone can view public reviews" on public.reviews for select using (is_public = true);
create policy "Users can insert own reviews" on public.reviews for insert with check (auth.uid() = user_id);
create policy "Users can update own reviews" on public.reviews for update using (auth.uid() = user_id);
create policy "Users can delete own reviews" on public.reviews for delete using (auth.uid() = user_id);

-- Quotes: owner only
create policy "Users can manage own quotes" on public.quotes for all using (auth.uid() = user_id);

-- Collections: owner only
create policy "Users can manage own collections" on public.collections for all using (auth.uid() = user_id);
create policy "Users can manage own collection_reviews" on public.collection_reviews for all
  using (exists (select 1 from public.collections c where c.id = collection_id and c.user_id = auth.uid()));

-- Public likes/bookmarks: authenticated users can add/remove own
create policy "Anyone can view likes" on public.public_likes for select using (true);
create policy "Authenticated can insert like" on public.public_likes for insert with check (auth.uid() = user_id);
create policy "Users can delete own like" on public.public_likes for delete using (auth.uid() = user_id);

create policy "Anyone can view bookmarks" on public.public_bookmarks for select using (true);
create policy "Authenticated can insert bookmark" on public.public_bookmarks for insert with check (auth.uid() = user_id);
create policy "Users can delete own bookmark" on public.public_bookmarks for delete using (auth.uid() = user_id);
