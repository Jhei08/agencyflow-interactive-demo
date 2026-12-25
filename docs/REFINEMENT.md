# Increment 5.3 — Workflow performance and typography

## Local Chrome measurements

Use the isolated Playwright setup in [Quality gates](QUALITY_GATES.md). After building, run in PowerShell.

```powershell
$env:PROFILE = '1'
try {
    node scripts/browser-check.mjs
    if ($LASTEXITCODE) { throw 'Profile failed' }
} finally {
    Remove-Item Env:PROFILE
}
```

One trace per revision, headless Chrome at 1440 × 900. Submit the default synthetic lead, then observe five seconds including playback. Counts are Chrome DevTools Protocol timeline events. The result time is the first animation-frame sample that saw HTTP 201 in the DOM. Sampling and tracing add overhead.

| Build                        | Paint | Layout | UpdateLayoutTree | TimerFire | Result sample |
| ---------------------------- | ----: | -----: | ---------------: | --------: | ------------: |
| 9a30ad9                      |   509 |     11 |              218 |         0 |         88 ms |
| 35decd1, motion changes only |   150 |      2 |              225 |         0 |         93 ms |
| 5.3 final                    |   151 |      3 |              253 |         0 |         54 ms |

The first two runs started after fonts were ready. The final script also lets navigation transitions settle. All runs ended with zero running animations. The initial build still had one entry effect at sampling start. The final build had zero before submission. Counts include the whole page. The style update count increased. These single runs do not establish a latency improvement, GPU utilization or frame rate.

Session has one app subscription. Submission publishes busy and completion. No React frame loop drives the trace. The tour timeout belongs to explicit playback and its effect cleans up on exit. The original workflow animated border color, shadow and connector clipping for consecutive nodes. A fixed outline now fades and scales on a pseudo-element, and connections change opacity. The 470 ms stage duration is unchanged. SVG score progress still animates stroke offset locally. No always-on layer hints or extra memoization.

Para comprobar la fluidez en el equipo del propietario, abre la compilación local con Chrome y usa el panel Rendimiento. Graba cinco segundos desde el envío del prospecto cualificado, con el movimiento activado. Repite con movimiento reducido y con la misma ventana. Compara fotogramas largos, actividad de pintura y capas. Comprueba también el cambio al Laboratorio durante la reproducción. La traza local no demuestra que se haya eliminado el lag en otros equipos.

## Local typefaces

Latin WOFF2 assets are vendored directly without npm installation. The upstream notices in public/fonts accompany the build under SIL OFL 1.1. Only the webfonts are requested by the UI. The app has no runtime font service.

| Face                   | Pinned Latin file                                                                                                             | Upstream license                                                                 |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| Inter variable         | [Fontsource 5.2.8](https://cdn.jsdelivr.net/npm/@fontsource-variable/inter@5.2.8/files/inter-latin-wght-normal.woff2)         | [Inter](https://github.com/rsms/inter/blob/v4.1/LICENSE.txt)                     |
| Manrope variable       | [Fontsource 5.2.6](https://cdn.jsdelivr.net/npm/@fontsource-variable/manrope@5.2.6/files/manrope-latin-wght-normal.woff2)     | [Manrope](https://github.com/google/fonts/blob/main/ofl/manrope/OFL.txt)         |
| JetBrains Mono regular | [Fontsource 5.2.6](https://cdn.jsdelivr.net/npm/@fontsource/jetbrains-mono@5.2.6/files/jetbrains-mono-latin-400-normal.woff2) | [JetBrains Mono](https://github.com/JetBrains/JetBrainsMono/blob/v2.304/OFL.txt) |

Home requests HTML, CSS, JavaScript, Inter and Manrope. Node gzip per text asset plus unmodified WOFF2 totals 165,369 bytes, excluding HTTP headers. Technical text adds 21,168 bytes on demand. This is a payload estimate for gzip hosting. The browser script intercepts local files and does not measure a deployed network.

## Contrast spot checks

Relative luminance ratios for primary text on background, secondary text on surface, muted text on elevated surface and error text on error surface were 15.75, 8.40, 6.27 and 6.39 respectively. The control border against the elevated surface measured 3.66. These samples do not constitute a WCAG certification.
