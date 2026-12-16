-- Blog posts get a type: a blog article or a news item (shown on /blog and /nieuws).
alter table public.blog_posts add column if not exists category text not null default 'blog';
alter table public.blog_posts drop constraint if exists blog_posts_category_check;
alter table public.blog_posts add constraint blog_posts_category_check check (category in ('blog','nieuws'));
create index if not exists blog_posts_category_published_idx on public.blog_posts (category, is_published, published_at desc);
