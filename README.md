# HyViGS-SLAM

**Hybrid Gaussian Splatting SLAM with Classical Visual-Inertial Estimation and Geometric Foundation Model**

Junxiang Pang · Lipu Zhou · Zhenzhong Wei  
Beihang University

[Paper PDF](assets/paper/HyViGS-SLAM.pdf) · [Desktop preview](preview.jpg) · [Mobile preview](preview-mobile.jpg) · [Per-view PSNR](assets/views/per-view.csv)

![HyViGS-SLAM and VIGS-SLAM slider on Oxford Spires CC03](assets/comparison.jpg)

## Interactive comparison

Open the project page and choose **Comparison**. Drag the divider or use the arrow keys. Shift with an arrow moves the divider in larger steps. **Reference** shows the camera image. The expand button opens a larger view and Escape closes it.

- **Images** includes six selected views from ORI, Oxford Spires and Hilti 2026. Each pair uses a common camera projection at a matched timestamp and each system’s estimated pose. Both systems’ online Gaussian maps were rendered at three times the evaluation width and height for display (`@3x.png`). The dB labels report single-frame PSNR measured on the original evaluation images over a shared mask before display cropping. Oxford sky regions appear gray. Original images, display renders, timestamps and masks are under `assets/views`.
- **Video** shows the 2,804 consecutive ORI R05 frames from 75 to 2878 at 30 fps. Both methods and the camera reference share one video clock. The player extracts three aligned 448 × 218 center crops from the same decoded frame. This clip uses online maps without offline refinement.
- **Videos** presents an offline-refined Oxford map tour, synchronized online rendering, and four trajectory plots. The efficiency table uses the ORI R03 measurements reported in Table V. The aggregate figures in the abstract cover R03–R05.

## Local preview

Open `index.html` directly, or run the following in the repository root and visit [the local preview](http://localhost:8000/).

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

## Project links

The **GitHub Repo** and **arXiv Page** buttons have no destination yet. Set `github` and `arxiv` in `projectLinks` near the top of [app.js](app.js) to activate either button.

## GitHub Pages

Publish the contents of this directory at the repository root. In **Settings → Pages**, select **Deploy from a branch**, then **main** and **/(root)**. Save the configuration. See the [GitHub Pages publishing guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

All media and fonts use relative paths. The site needs no build step. The BibTeX entry describes the supplied manuscript and can be updated when publication details are available.

The page design draws inspiration from [HyVGGT-VO](https://geneta2580.github.io/HyVGGT-VO.io/). The [Beihang University emblem and wordmark](https://geneta2580.github.io/HyVGGT-VO.io/static/images/beihang.png) come from the same site and appear in white over the video. The [GitHub](https://cdn.jsdelivr.net/npm/simple-icons@v13/icons/github.svg) and [arXiv](https://cdn.jsdelivr.net/npm/simple-icons@v13/icons/arxiv.svg) icons come from Simple Icons. The locally hosted [Inter font](https://rsms.me/inter/) is distributed under the [SIL Open Font License](assets/fonts/OFL.txt).
