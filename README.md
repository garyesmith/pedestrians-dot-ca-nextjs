
# Pedestrian Collision Next.js Front End and Moderation Tools

A Next.js application that displays a map of pedestrian collisions retrieved from a Supabase database, and also contains a password protected folder under the `moderate` path that displays all collision records retrieved by the [FireCrawl Search repo](https://github.com/garyesmith/Pedestrian-Collisions-Firecrawl-Search/) and allows them to be deleted, tagged, and approved.

Dependencies on these env variables defined in GitHub repo under `settings` > `secrets & variables` > `actions` > `secrets`:
- NEXT_PUBLIC_SUPABASE_URL
- NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
- GEOCODIO_API_KEY

Core search and insert functionality is located in `search.py`

**Implementation**

This site is coded using the [Next.js and Supabase Starter Kit](https://demo-nextjs-with-supabase.vercel.app/) framework.

This framework brings important core functionality including authentication of users, which are stored in the `auth` schema inside the Supabase database, separate from the `public` schema which stores collision data.

**Routes**

`/app/page.tsx` - The public-facing front page of the site displaying a map of collision records that have been `approved` and the same information beneath in a table. Filtering, sorting and searching functionality is in progress.

`/app/moderation/page.tsx` - The password-protected moderation tools which display all collision records in `draft` state, newest to oldest, and permit each to be either deleted, or tagged with additional information and approved. This includes an integration with [Geocod.io](https://www.geocod.io/) for geolocation, though the resulting latitude and longitude values can be overwritten manually when required, as Geocod.io struggles with some non-specific address locations.

`/auth/sign-up` - This default page permits registration of a new moderator user (also linked via the Login page that appears when attempting to visit the `/moderation` URL when not authenticated.) 

Note that the ability for new users to register is currently **disabled** in the Supabase dashboard under `Authentication` > `Sign-In / Providers` > `User Signups` > `Allow new users to sign up` with one moderator user already created under the developer's main email address. In the future, if additional moderators are required, toggle this Supabase setting to allow new users to sign up, create the users, then toggle it off again to prevent unwanted public access to the moderation tool. In the future, it may be helpful to expore the Invite-Only user registration abilities of this framework.