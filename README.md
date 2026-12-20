# Lead Management System

[Live application](https://lead-management-system-chi-six.vercel.app) · [Database schema](supabase/schema.sql) · [Environment variables](.env.example)

Register with an email and password. If asked, confirm the email before signing in. Each account has its own lead list. Use **Add lead** to record an enquiry. Select a name to see all details, schedule a follow-up, change the status or delete the record.

The dashboard counts all of your leads, including Contacted. Select a status card to narrow the list, or Total leads to clear the status filter. Search by name, email or phone. The list shows ten records per page and sorts by creation time. Creation dates display in Indian Standard Time. Follow-up dates are calendar dates.

## Local setup

1. Install Node.js 24 with npm. Clone this repository and open the project directory.
2. Create a Supabase project, enable email/password authentication and run [the schema](supabase/schema.sql) once in the SQL editor of the empty project.
3. Copy `.env.example` to `.env.local`. Set `NEXT_PUBLIC_SUPABASE_URL` to the project URL and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` to its publishable key. Never put a service role key in the app.
4. In Supabase Authentication → URL Configuration allow `http://localhost:3000/login` as a redirect URL.
5. Run the following commands and open [localhost](http://localhost:3000).

```sh
npm ci
npm run dev
```

Run `npm run check` for strict TypeScript checks. Run `npm run build` followed by `npm start` for a production build.

## Vercel

Import the GitHub repository as a Next.js project or deploy the root directory directly. Set both variables from the example file before building. Set the production Site URL in Supabase Authentication to the deployed origin and add the deployed URL ending in /login to the allowed redirects. Redeploy after changing environment variables.

## Rendering and REST API

- **SSR** — Next.js renders the protected home page on each request. It verifies the Supabase user, redirects signed-out visitors to /login and loads the first page and totals from PostgreSQL. The session proxy refreshes cookies.
- **CSR** — React TypeScript components handle the sign-in form, editor, search, sorting and pagination. The dashboard requests updated records after a change without reloading the whole page. Tailwind CSS handles styling.
- **REST** — GET /api/leads accepts q, status, sort (newest or oldest) and page. POST /api/leads creates a record. PUT and DELETE use /api/leads?id=UUID. Write requests use application/json. POST and PUT accept full_name, email, phone, company, source, status, follow_up and remarks. Follow-up status requires a date. The server validates fields and PostgreSQL assigns the owner and creation time. Row-level security restricts reads and writes to the signed-in owner.

## Manual checks

1. Open / while signed out. Expect the login page and a 401 from /api/leads.
2. Register, sign in and add eleven leads. Verify the second page, both sort orders and searches by name, email and phone.
3. Set a follow-up date, then change the status to Converted. Check the counts and reload to verify persistence.
4. Sign in with another account. Verify the first account's records are absent. Return to the first account and delete a lead.
