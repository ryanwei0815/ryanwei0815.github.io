# Publishing a skill output to the Showcase

1. Put the output images and an `output.json` in one folder (format at the top of `publish_output.py`).
2. From the repo root: `python3 tools/publish_output.py path/to/folder --push`

The script resizes the images into `img/`, adds a card to the top of `showcase.html`, writes `showcase/<slug>.html`, adds it to `sitemap.xml` and `showcase/outputs.json`, then copies the cards to the home page, the product pages and the Case Factory site (`sync_outputs.py`), then commits and pushes. Without `--push` it only changes local files, so you can look first.

Publish only work the owner asked to publish. Never publish client work, real-brand concepts or anything private, and keep the provenance label honest.

If you add or edit a Showcase card by hand, run `python3 tools/sync_outputs.py` afterwards so the other pages match.
