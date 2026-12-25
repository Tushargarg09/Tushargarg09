# Profile artwork

The [profile README](../README.md) serves all graphics from this directory. The two banners and two activity charts have compact layouts for screens up to 600 pixels wide. Both banners respect the browser’s reduced motion setting.

## Updating activity

[Refresh GitHub activity](../.github/workflows/activity.yml) runs on Mondays at 04:27 UTC. It can also run manually from the Actions tab on `main`. The workflow uses the repository’s built-in `GITHUB_TOKEN` and commits only the two activity SVGs if their contents change.

The [generator](../scripts/activity.mjs) counts public repositories owned by Tushargarg09, including forks. The line shows a running total of GitHub contributions since January 2023, grouped by month. The latest month can be incomplete. The generator checks each year against GitHub’s total before writing either file.

To regenerate locally, run `node scripts/activity.mjs` with Node.js 22 or newer and a GitHub API token in the `GITHUB_TOKEN` environment variable. This command only writes the SVG files.

## Design credits

The keyboard uses the TG mark from [Tushar’s portfolio](https://github.com/Tushargarg09/Portfolio). The banner lettering uses outlines of DM Sans and JetBrains Mono.

The .NET, Swagger, JavaScript, React, Tailwind CSS, Vite, Python and LangChain icons use paths from Simple Icons 16.41.0 (CC0-1.0). The remaining icons are custom drawings. Trademarks belong to their respective owners.
