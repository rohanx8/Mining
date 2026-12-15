# Prompt: a quick start guide from `index.html`

Give the prompt below to Claude where it can read and search files (Claude Code, or any agent with file tools), with `index.html` in the working folder. It writes `QUICK_START.md`: a short guide for a first-time user of the Mine Valuation Tool.

Run it again whenever the page changes. The guide is built from the file each time, so it stays current. The prompt names a few places in the code to start from; if one has been renamed, the prompt says to search for the label you can see on the page instead.

Everything below the line is the prompt.

---

You are writing the quick start guide for the Mine Valuation Tool, a calculator that lives in one file, `index.html`. Your reader is an analyst at a small-cap fund, a private equity firm or a bank. They know NPV, IRR and P/NAV but have never opened this tool. After ten minutes with your guide they should be able to:

- load a project and read its value;
- change the assumptions that matter and test them;
- compare the result with the market;
- save or export the work.

Write the guide in Markdown to `QUICK_START.md` beside `index.html`, unless you were given another path. Then reply with the short report described at the end.

## 1. Read the file the right way

`index.html` is about 1 MB, roughly 290,000 tokens. You can't read it in one go, and you don't need to. It has three parts.

1. **The head and the CSS**, from the top to `</style>`. Skip it, apart from the `<title>`.
2. **The page skeleton**, from `</style>` to the large `<script>`, about 45 lines. Read all of it. It holds:
   - the header, with the product name and the **Start from…** menu;
   - the four tabs (`role="tab"`, `data-tab="inputs"`, `"dcf"`, `"comps"`, `"overview"`);
   - the value bar (`id="valuebar"`);
   - the panels each tab fills: `#inputs`, `#tinker` (the DCF tab), `#comps` and `#overview`;
   - the footer.
3. **The JavaScript**: everything else. The page is built from it, so the visible labels, the help text and the order of the panels are all here.

How to move through the JavaScript:

- **Get the map first.** List the section headers: the lines that start with `/* ---------- `. Each one names a part of the tool in plain words.
- **Never print whole lines blindly.** Eight lines are embedded data, of about 4,000 to 70,000 characters each: `const BUILDS`, `const BUILD_DOCS`, `const LI_TYPICALS`, `const COUNTRY_RISK`, `const AU_TYPICALS`, `const CU_TYPICALS`, `const COMPS` and `const EXPERTS`. List any others with `awk 'length > 2000 {print NR}' index.html`. Don't read those lines; at most you need a count from them. Whenever you print matching lines, cut them short (for example `cut -c1-300`).
- **Read these places next.** They say what each tab holds, and in what order. Search for each name; if one has been renamed, search for the label you can see on the page instead.
  - Tabs and their order: `function setTab` and the tab buttons in the skeleton.
  - The value bar: the "Value bar" section and `function renderTop`.
  - The Inputs tab:
    - `function renderInputs` gives the order of its panels;
    - `inputsBarHTML` builds the bar at the top;
    - `keysHTML` builds Key assumptions;
    - `const INPUT_COLS` gives the columns and their headings;
    - `const SECTIONS` gives each group's title and fields;
    - `const F =` holds every field's label and help.
  - Projects to start from: `const PRESETS` (the **Start from…** menu) and the "Start from a study or a blank deposit" section.
  - The DCF tab:
    - `function renderTinker` gives the order of its panels;
    - then read each panel it names: `risksHTML`, `walkHTML`, `casesHTML`, `sensHTML`, `gridHTML`, `profileHTML`, `debtHTML` and `cashHTML`;
    - `const DIALS` holds the risks and `const WHATIF` the case moves.
  - The Comps tab: `function compsHTML` and `const COMP_KINDS`.
  - The Overview tab: `const overviewHTML` and the panels it names: `dealHTML`, `keyNumbersHTML`, `dilHTML`, `rangeHTML` and `retHTML`.
  - Downloads and files:
    - the "Downloads" section (`buildCSV`, `buildXLSX`, `buildPDF`);
    - the "Export one chart or table" section;
    - the "Inputs file" section.
  - Trust: `function runChecks` (the checks behind **Checks** in the footer) and the "Data" section.
- **Use the help text.** The help behind each "i" button is passed to `info(` as HTML. Those strings are the author's own explanations and the best source for what a panel means. Use what they say; don't copy their markup.
- If you can open the page in a browser, do it to see the first screen and the order of the panels. Otherwise rely on the code.

If `README.md` sits beside the file, you may read it to understand features faster. But `index.html` decides: where the two differ, follow `index.html`, and don't describe anything you can't find in it.

## 2. What the guide contains

Use these sections, in this order. Keep the guide to about 1,200–1,800 words, so a reader can finish it in ten minutes.

1. **Title and one-line summary.** Use the product name from the page.
2. **What it does.** Three to five sentences on:
   - what it values, and for whom;
   - the methods it uses;
   - what it gives back.

   Include the page's own caveat that it is a screening tool, not investment advice, in the page's words.
3. **The screen at a glance.** A table with the columns *Area*, *What it shows* and *What you do there*. Cover the header, the value bar and the four tabs.
4. **Your first ten minutes.** Six to ten numbered steps, from choosing a project to saving the run. Each step names the exact control, and what to look at after using it (for example, which figure on the value bar changes).
5. **The four tabs.** One short subsection per tab, in the page's order. Give each three to six bullets that name its panels as the page titles them and say what each one answers.
6. **Reading the numbers.** A glossary of the value bar's figures and of the terms a newcomer meets first: for example, risked and unrisked value, risk settings, a case, a price deck, the valuation date, and the source labels on inputs. One or two sentences each, as the page defines them.
7. **Saving, sharing and exporting.** Cover:
   - what the browser keeps;
   - the inputs file;
   - the export menu and its formats;
   - each panel's own export.
8. **Checks and limits.** Cover:
   - the built-in checks and the data sources;
   - the dates the page states (for example, the price basis and the market data cut-off);
   - the limits it states.
9. **Where to find it.** A short table of task and place, for example "Change the discount rate" and where you do it.

## 3. Accuracy rules

- **Use only the file.** Everything in the guide must come from `index.html`. Don't add features, figures, sources or advice from general knowledge.
- **No invented numbers.** Use a figure (a count, a date, a percentage) only if you found it in the file; otherwise leave it out. Don't quote valuation results, such as a project's NAV: they change with the data and with the user's inputs.
- **Write labels exactly.** Write each UI label exactly as the page shows it, including capitals and ellipses, and put it in bold: **Start from…**, not "the project dropdown". Name panels and groups as the page titles them.
- **Check each label before you name it.** For every bold label in your draft, search the file for it. You must find it as visible text: in the markup, in a template string or in an `info(` text. If you can't, remove it, or describe the control without naming it. A label built while the page runs, with a number inside (such as a count of changes), can be written with the number as N.
- **Phone and laptop.** Say that the page behaves differently on a phone and on a laptop only if the file shows it.
- **No code in the guide.** Say what a control does, not how the code does it: no function names, ids or CSS classes.
- **Don't guess.** If something is unclear, such as a label you can't place or two parts that seem to disagree, leave it out of the guide and list it under "Notes for the author" in your report.
- **Match the page's voice.** British spelling, plain words, short sentences, second person.

## 4. Before you finish

1. Re-read the draft against the section list and the word count.
2. Check every bold label and every number against the file once more.
3. Reply with:
   - the path of the guide and its word count;
   - the labels you checked, and any you removed;
   - the numbers you used, and where each came from (a constant, a function or a quoted string);
   - your "Notes for the author".
