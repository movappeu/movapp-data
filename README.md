# Data files for movapp.cz applications

> [movappeu/movapp](https://github.com/movappeu/movapp)
> / [movappeu/movapp-apple](https://github.com/movappeu/movapp-apple)

Source is under MIT license. Texts, images and audio files are
under [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/deed.cs) license.

## Project history and maintenance

Volunteers from [Česko.Digital](https://cesko.digital/) created Movapp in spring 2022 in response to Russia’s invasion of Ukraine. Česko.Digital supported the project until the nonprofit’s closure at the end of 2026. The repositories moved to the Movapp GitHub organization.

Movapp is in maintenance mode. [RedTag.studio](https://redtag.studio/) maintains the project and pays for the domains. [GitHub Pages](https://pages.github.com/) hosts the websites. [Email.cz](https://email.cz/) provides free email hosting.

[Project overview](https://github.com/movappeu) · [Send feedback](https://github.com/movappeu/movapp/issues/new?template=feedback.yml) · [pryvit@movapp.cz](mailto:pryvit@movapp.cz)

## Why?

This repository is for opening our data files to #opensource community. Our applications copy the data files as needed.

Our data is created and updated in
Airtable ([Phrases](https://airtable.com/appLciQqZNGDR3J6W/tblDQ7VuXpW6WmPpH/viwtUJ5B0HM7Zbe6Z?blocks=hide)
and [Categories](https://airtable.com/appLciQqZNGDR3J6W/tbl99lSvZaGW2czPu/viw5DEx2It8pelQrt?blocks=hide), login required).

### Languages

We are providing translations from Ukraine to given languages

| Language     | Dictionary | Alphabet |
| ------------ | ---------- | -------- |
| Ukraine (uk) | ✅         | ✅       |
| Czech (cs)   | ✅         | ✅       |
| Slovak (sk)  | ✅         | ✅       |
| Polish (pl)  | ✅         | ✅       |
| English (en) | 🆘         | 🆘       |

> What to add new language? Contact us at [pryvit@movapp.cz](mailto:pryvit@movapp.cz)

## Tools

We have developed some tools to help us automate boring stuff using nodejs scripts written in Typescript.

### Development

At first install all dependencies.

```bash
npm install
```

-   We need to convert out Typescript code to nodejs Javascript using `ts-node`
    -   `npm run build` Build once
    -   `npm run watch` Build on changes
-   We need to ensure same style of code using `npm run lint`

### AirTable to JSON data structure

-   [AirTable npm docs](https://www.npmjs.com/package/airtable)
-   [AirTable API - login required](https://airtable.com/appLciQqZNGDR3J6W/api/docs)
-   [Process diagram](https://app.diagrams.net/#G1mYrjyU01kJwz6Tg72o2B2XFDwVJn9AhC)
-   [Azure SDK](https://docs.microsoft.com/cs-cz/azure/cognitive-services/speech-service/)

### API keys

-   You can set environment variables by creating a `.env` file according to `.env.example`.
-   You can also use run configurations (PHPStorm or any other IDE). Set the environment in GUI and do not store the file to the repository.
-   Alternatively, you can set environment variables using the command line:

```bash
export AIRTABLE_API_KEY=YOUR_SECRET_API_KEY
export AZURE_SUBSCRIPTION_KEY=KEY
export AZURE_REGION=REGION
#export DEBUG=true
```

### Running the script

> For showing debug logs use DEBUG=true environment (in file or by passing to cli)

```bash
npm run build:dictionary
npm run build:alphabet
```

#### Using Github actions

[![Build from AirTable](https://github.com/movappeu/movapp-data/actions/workflows/airtable.yml/badge.svg?branch=main)](https://github.com/movappeu/movapp-data/actions/workflows/airtable.yml)

1. Go to [Actions / Build from AirTable](https://github.com/movappeu/movapp-data/actions/workflows/airtable.yml)
2. Pres `Run workflow` on the right side above "workflow runs table" button and select `main` branch and `Run workflow`

## Using the data

### Publish the data on GitHub Pages

Keep the public URL `https://data.movapp.eu/`. Applications and JSON files use this URL.
Publish the contents of `data/` at the site root. For example, `data/team.v1.json` must be
available at `https://data.movapp.eu/team.v1.json`.

Use Node.js 24 to build and check the site. These commands do not need API keys or an install step.

```bash
npm run build:pages
npm run test:pages
```

The build copies the files to `dist/pages/` and adds an `index.html` file to each directory.
The test checks the file contents, directory links and asset paths in the JSON files.
The **Publish Movapp data** workflow runs these checks on pull requests. It deploys the site
on pushes to `main` and on manual runs from `main`.

#### Switch hosts

1. Keep Vercel active. Save the current DNS records for `data.movapp.eu` for rollback.
   Check monthly traffic against the [GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits).
2. In **Settings → Pages**, select **GitHub Actions** as the source. Run **Publish Movapp data**
   from `main`. Leave the custom domain field empty for this test.
3. Use the same commit for the local build and the deployment. Check the preview before you change DNS.
   The test compares sample JSON and image files, checks cross-origin access and requests part of an MP3.
   It rejects redirects. Absolute URLs in the preview JSON still point to production.

   ```bash
   npm run test:pages -- https://movappeu.github.io/movapp-data/
   ```

4. Plan for HTTPS before you switch traffic. GitHub may need time to issue the certificate after
   the DNS change. If uninterrupted HTTPS is required, keep Vercel in service until you have a
   proxy with a valid certificate for `data.movapp.eu` that can switch between both hosts.
5. For a direct switch, set the [Pages custom domain](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site)
   to `data.movapp.eu` in **Settings → Pages**. Replace the DNS records for this subdomain with
   a CNAME to `movappeu.github.io`. Enable **Enforce HTTPS** when available.
6. After DNS points to Pages, run `npm run test:pages -- https://data.movapp.eu/`.
   Check the root and story listings, audio playback and cache freshness in the applications.
   If a check fails, restore the saved DNS records. Keep Vercel active until the checks pass
   and the old DNS records expire.

### Release strategy of `team.json`

-   If you change the file structure (breaking changes), you must release a new version of `team.json`,example: `team.vX.json`.
-   If you added new property in `team.json` you have to adjust team.schema.json.
-   If the changes contains only new additions (new name, new section) then we do not need to update the clients so no need of new version

### Kid's section

The movapp website and apps have a separate [vocabulary section for children](https://www.movapp.cz/kids) (and a [memory game](https://www.movapp.cz/kids/memory-game)). Phrases for these sections are stored the same way as any other phrase category. Use the `recSHyEn6N0hAqUBp` category id to retrieve the Kid's section phrases.

## Stories data for iOS and Android

The idea is to manage stories in central repository that will be automatically distributed to client apps without any dev cost (just reviewing the PR). 

### Adding new story

1. Create new folder in `data/stories` folder. The name of the folder is a URL slug of the story.
    1. In this folder add all story MP3s named by a language code: `uk.mp3`, `cs.mp3`, `pl.mp3` and more.
    2. Generate the `metadata.json` file, you can use `stories_transformer.rb` for now, just open command line and type `ruby stories_transformer.rb path_to_web_file` and move the file to this folder and rename it to `metadata.json`
2. Add your story to the `data/stories/metadata.json`
3. Add new folder into `data/images/apple` or `data/images/android` folder the name is the same as the URL slug of the story.
    1. For apple use @1, @2, and @3 images (you can use [resizer](https://hotpot.ai/icon-resizer))
    2. For Android you have to use `webp` file.
