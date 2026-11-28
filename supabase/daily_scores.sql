create table if not exists public.daily_scores (
  date_key text not null,
  player_id text not null,
  name text not null,
  word text not null,
  score integer not null,
  won boolean not null default false,
  updated_at bigint not null,
  primary key (date_key, player_id)
);

create index if not exists idx_daily_scores_rank
  on public.daily_scores (date_key, score desc, updated_at asc);

alter table public.daily_scores enable row level security;

grant select, insert, update on public.daily_scores to anon, authenticated;

drop policy if exists "public read daily scores" on public.daily_scores;
create policy "public read daily scores"
  on public.daily_scores for select
  to anon, authenticated
  using (true);

drop policy if exists "public insert daily scores" on public.daily_scores;
create policy "public insert daily scores"
  on public.daily_scores for insert
  to anon, authenticated
  with check (
    char_length(player_id) >= 8
    and char_length(player_id) <= 80
    and char_length(name) > 0
    and char_length(name) <= 24
    and score >= 0
  );

drop policy if exists "public update daily scores" on public.daily_scores;
create policy "public update daily scores"
  on public.daily_scores for update
  to anon, authenticated
  using (true)
  with check (
    char_length(player_id) >= 8
    and char_length(player_id) <= 80
    and char_length(name) > 0
    and char_length(name) <= 24
    and score >= 0
  );
