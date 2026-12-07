# UI spec: learned deep kernels on Blob-D

Written before the code. Every number on the page is rendered from `data.json`, which `build/project_data.py` writes from `claims.json` and the validated results; the trial inspector shows the raw per-trial records that the validator checked.

## Audience and job

Danica Sutherland and her group, who know MMD tests well and will judge in a minute whether the work is careful. Their job on the page: see the question, see what the paper showed and how close the reproduction came, open one reproduction trial and check it, then read the extension, which compares the Table 6 covariance setting with the released sampler setting.

## Direction

- Product: a record of one reproduction and one paired experiment on the Blob-D benchmark of a deep-kernel two-sample test.
- Character: exact, unhurried, a little warm.
- World: a statistician's paired-trial ledger on cream paper, pencil marks for each test pair, one orange pencil for the arm under question.
- Signature: a strip of 50 pencil marks per trial, one per test set, filled where the test rejected the null. It is the research object itself: test power is the share of filled marks. The first screen shows one saved reproduction trial this way.
- Revision (relaunch): the first version led with the covariance plate. A page that opens on a difference between the code and the table reads as a report against the authors, so the first screen now leads with the paper's question and the reproduction, and the plate sits in the extension section, framed as two settings.
- Restraint: the orange accent marks only the released-sampler marks and the one action; everything else is ink and paper neutrals.

## Type pairing

Seravek (fallback Gill Sans, system sans) for headings, labels and controls at weights 400 and 500; Iowan Old Style (fallback Palatino, Georgia) for running text; Menlo (fallback ui-monospace) with tabular figures for matrices, counts and intervals. Scale 1.25: 0.8, 1, 1.25, 1.563, 1.953, 2.441 rem. Body line height 1.6, headings 1.2.

## Palette and contrast

Declared in `palette.json`, checked by `prt contrast`.

- Light: paper #fbf8f3, ink #1f1b16, muted ink #5b5348, accent #b04a00 (released arm, primary action), slate #36495c (Table 6 arm), hairline #d9d1c4 (decorative only).
- Dark: paper #1a1714, ink #efe9e0, muted #b8ad9e, accent #f0904f, slate #9fb6cc.
- Text pairs meet 4.5:1; chart marks and control borders meet 3:1.

## Spacing

4px base; steps 4, 8, 12, 16, 24, 32, 48, 64. Section gap 64, group gap 24, item gap 8. Measure 68ch for text.

## Layout archetype

Paired trial ledger split. First screen: the paper's question, what it set out to do, the reproduction claim C7 with its denominator and one action (open the saved trial in the inspector) on the left; the saved reproduction trial strip on the right. Below: the paper section, the reproduction section, the extension section (the two settings, the covariance plate, the finding and the one measured chart), the trial inspector (the only application view), then disclosures for methods and limits, evidence, unrun work, sources and licenses. Every heading names its own setting (n_b, sampler, method) so no claim sits under a heading about another condition. Columns use `.stack-grid` and `.pair-list` so they stack at 200% and 250% text.

## Signature visualisation and the chart

- Covariance plate, in the extension section only (diagram, not data): ellipses at 2 standard deviations computed from the two corner-blob matrices in claim C5; other blob centres shown as small marks only, because the page has no claim for their covariances.
- Measured chart: the 35 paired MMD-D differences (released minus Table 6) as dots on one axis, with the mean, the 95 percent interval, the -0.05 tie margin and the 0.10 target from claims C1 and C4. The trial picked in the inspector is ringed.

## Application: trial inspector

Pick the setting (reproduction at n_b = 40, or extension at n_b = 20), the method (MMD-D or MMD-O) and a trial seed. It opens on the saved example, the MMD-D reproduction trial with the fewest rejections. Reproduction: one row of 50 marks, compared with the total over both development trials and the Table 4 value from C7. Extension: two rows, one per setting on the same seed, ringed where they disagree, with a summary of both counts. Reproduction trials come from the development baseline files that C7 cites; extension trials from the validated raw JSONL. Export writes a JSON record with the setting, package version, data sha256, claim ids, the hit vectors and (extension) the discordant indices; `tools/check_export.py` recomputes all of it from `data.json` and rejects any mismatch. Step through plays the trials of the chosen setting once, one per 700 ms, pauses on a hidden tab, and is replaced by the static selector under reduced motion.

## Control states

Buttons and selects at 44px minimum; hover is a surface step, focus is a 3px ring in ink, pressed method buttons use `aria-pressed` with a filled accent edge. Disabled: none needed. Loading text with `aria-busy`, error box with a Retry button.

## Motion

Only the user-started step-through. No load animation, no hover scaling.

## Copy tone

Plain and specific, first person where the claim text is first person, no hype, numbers only from claims with their denominators.

## References used

1. Unslop signs list (Damir Sokolovsky, CC BY 4.0): decided against tracked uppercase labels, glows and multi-shade accents; one accent used for one meaning.
2. The paper's own Figure 1 style of plotting Blob samples on a grid: decided the plate shows the 3 by 3 grid with the corner blob enlarged.
3. Paper lab notebooks and tally sheets: decided the hit strip is a row of pencil-like marks, filled for a rejection, ringed for disagreement.
4. Statistical forest plots: decided the single chart is a dot strip with an interval band and reference lines, not bars.
