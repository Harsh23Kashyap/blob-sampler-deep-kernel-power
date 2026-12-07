# Unslop review

Checked against the Unslop signs list (Damir Sokolovsky, CC BY 4.0, commit 620163e). Three screenshots opened, all of the build after the first QA run: desktop at 100% text, tablet at 200% text, phone at 250% text.

## Signs found and fixed

- Type: the h1 broke inside "Blob-D" ("Blob-" then "D") at desktop width. Fixed with a no-wrap span on "Blob-D" and "deep-kernel" and a wider measure (26ch).
- Type: setting labels such as "n_b = 20" and "MMD-O" split across lines at 250% text, which separates the setting from its heading. Fixed with non-breaking spaces and no-wrap spans in every heading that names a setting.
- Components: in the chart the "tie margin" and "mean" labels sat on top of each other over the interval band. Fixed by anchoring the tie margin label to the left of its line, the target label to the right of its line, and moving the mean label under the axis.
- Spacing: the two corner-blob matrices wrapped mid-matrix in a two-column list at tablet width. Fixed by stacking label above value in that list at every width.
- Layout: the screen-reader-only status line was measured as a squeezed column at 200% and 250% text; it is now hidden once data loads.

## Signs checked and absent

No gradients, glows, glass cards, blobs or radial washes. Headings at weight 500, no uppercase tracked labels, no italics for emphasis. No emoji or icon set. One accent (#b04a00 light, #f0904f dark) used for one meaning: the released-sampler arm and the single primary action. The chart has one highlighted series (the selected trial and the mean) over neutral dots. No hype words, no exclamation marks, no badges, no hover scaling, no load animation; the only motion is the user-started step-through.

## Relaunch review (first screen reworked)

The first screen used to open on the covariance plate, a difference between the released sampler and Table 6. It now opens on the paper's question, the reproduction claim (99 of 100 at n_b = 40 against 0.985 in Table 4) and one saved reproduction trial; the plate, the matrices and the extension result moved to the extension section, labelled as the Table 6 setting and the released sampler setting. QA ran once after the change: 42 of 42 checks passed. Two screenshots opened of that build: desktop at 100% text and phone at 250% text.

- Copy: the plate label read "Table 6 Sigma" beside "released sampler"; both now name a setting ("Table 6 setting", "released sampler setting").
- Phone at 250%: headings, the claim and the action read in order without overlap; the saved trial strip keeps its 50 marks at a fixed size and scrolls sideways inside its labelled scroll region rather than shrinking below legibility.
- Desktop: one accent still marks one meaning (released-sampler marks and the primary action). No new signs found.

## Direction kept

A paired-trial ledger on cream paper: Seravek labels, Iowan Old Style text, Menlo figures, and the 50-mark trial strip as the first-screen visual; the corner-blob covariance plate stays as a diagram in the extension section.
