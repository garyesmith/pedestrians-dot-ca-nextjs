
# Pedestrians.ca collision tracker

## Overview

The [pedestrians.ca](https://www.pedestrians.ca/) Next.js application displays a map of pedestrian collisions retrieved from a Supabase database. It also implements password-protected tools that enable administators to add, edit, approve or hide collision records retrieved from various online news sources, populated via scheduled Python scripts hosted in the separate [pedestrians-dot-ca-python](https://github.com/garyesmith/pedestrians-dot-ca-python) repository.

## Env Config

This app has dependencies on the following environment variables, which must be defined in `.env.local` or in the configuration settings of the remote hosting platform (ex. Vercel):

- NEXT_PUBLIC_SUPABASE_URL
- NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
- NEXT_PUBLIC_SUPABASE_SCHEMA (`dev` or `public`)
- GEOCODIO_API_KEY
- DEPLOYED_URL (absolute beginning with `http://` or `https://`)

## Implementation

This site is coded atop the [Next.js and Supabase Starter Kit](https://vercel.com/templates/next.js/supabase) framework.

This framework brings important core functionality including authentication of users, which are stored in the `auth` schema inside the Supabase database, separate from the `public` schema which stores collision data. 

## Authentication

The authentication code and logic is unchanged from that provided by the Starter Kit framework. Essentially, all routes except a few defaults and those exempted in the `proxy.ts` configuration are redirected to `/auth/login` route if not logged in.

## Routes

- `/app/page.tsx` - The public front page of the site displaying a map of collision records that have been `approved` and the same information beneath in a table. URL params to filter by city and date ranges are parsed here.

- `/app/moderation/page.tsx` - The password-protected moderation tools which display all collision records in `draft`, `approved` or `hidden` state, newest to oldest, and permit each to be either deleted, or tagged with additional information. These tools include an integration with [Geocod.io](https://www.geocod.io/) for geolocation, though the resulting latitude and longitude values can be overwritten manually when required, as Geocod.io struggles with some non-specific address locations, particularly in rural areas with numbered highways and concession roads.

- `/app/about` - Static HTML About page for the website.

- `/app/analysis` - The Analysis page for this website, which displays a number of graphs and charts to examine different aspects of the collision data, each rendered in its own component using the [Recharts](https://recharts.github.io/) library.

- `/app/auth` - Default routes provided by the [Next.js and Supabase Starter Kit](https://vercel.com/templates/next.js/supabase) authentication functionality. Note that new user registration has been disabled in the Supabase production configuration.

- `/app/downloads` - Triggers browser download of current collision and pedestrian data in three formats:
  - `/csv` - For analysis in Python or spreadsheets
  - `/geojson` - For QGIS usage or web map integration 
  - `/shapefile` - For ArcGIS Pro usage 

- `/app/news` - Displays paginated image links to third party news articles about pedestrian and traffic safety, distinct from the collisions reported on the front page. 

- `/app/privacy-policy` - - Static HTML Privacy Policy page for the website.

- `/app/terms-of-use` - - Static HTML Terms of Use page for the website.

## API Endpoints

There are two API endpoints available to authenticated users under the `/api` path:

### GET /census

Retrieves Canadian Census Division attributes for a map point in Ontario.

**Query Parameters**

| Parameter | Type | Required | Description |
|---|---|---|---|
| `lat` | `float` | Yes | Latitude of the location. |
| `long` | `float` | Yes | Longitude of the location. |

**Return Values**
| Name | Type |Description |
|---|---|---|
| `CDUID` | `string` | Canadian Census Division Unique Identifier. |
| `CDNAME` | `string` | Canadian Census Division Name. |
| `CDTYPE` | `string` | Canadian Census Division Type. |


### POST /resize-image

Downloads an image from a URL, resizes it to 250px by 250px, uploads the resized image to Supabase file storage, and updates the `image_url` field in the news article record to reference the resized image.

**Query Parameters**

| Parameter | Type | Required | Description |
|---|---|---|---|
| `url` | `string` | Yes | URL of image to resize. |
| `id` | `uuid` | Yes | ID of news article image is associated with. |

**Return Values**
| Name | Type | Description |
|---|---|---|
| `success` | `boolean` | `true` if all processes succeeded. |
| `publicUrl` | `string` | Public URL of resized image in Supabase storage. |


# Data Models

These are defined as types under `/lib/types`. Note that data models are abstracted from the Postgres table schema.

## Collisions

A geocoded pedestrian collision.

| Field | Type | Required | Description |
|---|---|:---:|---|
| `id` | `string` | Yes | Unique identifier for the collision. |
| `status` | `string` | Yes | Current status of the collision record. |
| `title` | `string` | Yes | Title or summary of the collision. |
| `url` | `string` | Yes | URL associated with the collision record. |
| `collision_date` | `string` | Yes | Date the collision occurred. |
| `collision_timeofday` | `string` | Yes | Time of day the collision occurred. |
| `image_url` | `string` | Yes | URL of an associated collision image. |
| `latitude` | `number` | Yes | Geographic latitude of the collision. |
| `longitude` | `number` | Yes | Geographic longitude of the collision. |
| `location` | `string` | Yes | Descriptive location of the collision. |
| `category` | `string` | Yes | Classification or category of the collision. |
| `pedestrians_injured` | `number` | Yes | Number of pedestrians injured. |
| `pedestrians_fatal` | `number` | Yes | Number of pedestrian fatalities. |
| `hit_and_run_reported` | `boolean` | Yes | Indicates whether a hit-and-run was reported. |
| `under_influence_reported` | `boolean` | Yes | Indicates whether impairment was reported. |
| `city` | `string` | Yes | City where the collision occurred. |
| `census_CDUID` | `string` | Yes | Census Division Unique Identifier (CDUID). |
| `vehicle_type` | `string` | Yes | Type of vehicle involved in the collision. |
| `road_type` | `string` | Yes | Type or classification of the road. |
| `updated_at` | `string` | Yes | Timestamp indicating when the record was last updated. |

---

## Pedestrians

An individual pedestrian involved in a collision.

| Field | Type | Required | Description |
|---|---|:---:|---|
| `id` | `string` | No | Unique identifier for the pedestrian record. |
| `collision_id` | `string` | Yes | Identifier of the associated collision. |
| `outcome` | `PedestrianOutcome` | Yes | Whether the pedestrian was injured or fatally injured. |
| `age` | `string` | Yes | Age range of the pedestrian. |
| `gender` | `PedestrianGender` | Yes | Reported gender of the pedestrian. |

---

## News

A news article associated with a reported collision.

| Field | Type | Required | Description |
|---|---|:---:|---|
| `id` | `string` | Yes | Unique identifier for the news record. |
| `title` | `string` | Yes | Headline or title of the news article. |
| `url` | `string` | Yes | URL linking to the original news article. |
| `collision_date` | `string` | Yes | Date of the associated collision. |
| `image_url` | `string` | Yes | URL of an image associated with the article. |

---

## Sources
An online publication used as a source for a collision or news article.

| Field | Type | Required | Description |
|---|---|:---:|---|
| `id` | `string` | Yes | Unique identifier for the source. |
| `domain` | `string` | Yes | Domain name of the source website. |
| `full_name` | `string` | Yes | Full or display name of the source. |
