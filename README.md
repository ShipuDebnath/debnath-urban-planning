# Debnath Studio · Urban planning

One of the four sites of Debnath Studio. 20 study projects, each a full 3D model you can orbit, walk or fly through.

**Live site:** https://shipudebnath.github.io/debnath-urban-planning/

## Put it online with GitHub Pages
1. Make a new repository named `debnath-urban-planning` and put everything in this folder into it. The easiest way is **GitHub Desktop** (Add local repository, then Publish): the web page takes only 100 files at a time.
2. Open **Settings → Pages**, choose **Deploy from a branch**, branch `main`, folder `/ (root)`, and save.
3. After a minute or two the site is at `https://<your-user-name>.github.io/debnath-urban-planning/`.

## Connect the four sites
Open `site.config.js`. Under `fields`, write the address of each site that is online in its `url`. An empty `url` shows "Coming soon". Do this in all four repositories: `debnath-architecture`, `debnath-interior`, `debnath-urban-planning`, `debnath-landscape`.

## Change names and details
Studio name, email and the text about the founder are in `site.config.js`. The projects are in `data.js` and `data/projects/`.

All projects are study projects: sites are real or realistic, the briefs, collaborators and figures are imagined.
3D people: MPFB/MakeHuman community assets (CC0; CC-BY 4.0 by Elvaerwyn, punkduck, Mindfront, Culturalibre, Janexx).
