# site

<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/3bea2081-1832-4421-be52-2c629c0c7158" />



My personal site. Next.js, Tailwind, deployed on Vercel.

```sh
bun install
bun dev
```

## Editing

Content lives in `src/data`:

- `profile.ts` name, tagline, about text, avatar, name card colour
- `links.ts` sidebar links
- `tools.ts` the tools scroller (icons go in `public/tools`)
- `repos.ts` extra repos, hidden repos and orgs
- `buttons.ts` the 88x31 buttons (images go in `public/88x31`)

Pinned repos, orgs and the bio come from GitHub and refresh every couple of
minutes. Set `GITHUB_TOKEN` if you run into the API rate limit.

The animated name card is in `src/components/name-card`.

## Blog

Posts are `.mdx` files in `content/blog`, shown at `/blog`. Write them in your
editor or at `/admin`. `content/blog/writing-posts.mdx` shows what's supported.
Custom components go in `src/components/blog/mdx-components.tsx`.

Environment variables for the admin:

- `ADMIN_PASSWORD` the login password, use a long random one
- `BLOG_GITHUB_TOKEN` only on Vercel: a fine-grained token for this repo with
  Contents read and write. Saving commits to the repo, which redeploys the site
- `BLOG_REPO`, `BLOG_BRANCH` optional, default `krishnassh/site` and `main`

Locally the admin edits the files directly, so `ADMIN_PASSWORD` in `.env.local`
is all you need. Drafts are visible in `bun dev` and hidden in production, but
they are still readable in the repo if it is public.
