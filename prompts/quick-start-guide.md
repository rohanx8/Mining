# Prompt: a quick start guide from `index.html`

Give the prompt below to Claude where it can read and search files (Claude Code, or any agent with file tools), with `index.html` in the working folder, and beside it the folders the page reads: `reference/` (one Excel workbook) and `studies/`. It writes `QUICK_START.md`: a short guide for a first-time user of the Mine Valuation Tool.

Run it again whenever the page changes. The guide is built from the file each time, so it stays current. The prompt names places in the code to start from; if one has been renamed, the prompt says to search for the label you can see on the page instead.

Everything below the line is the prompt.

---

You are writing the quick start guide for the Mine Valuation Tool, a calculator that lives in one file, `index.html`. Your reader is an analyst at a small-cap fund, a private equity firm or a bank. They know NPV, IRR and P/NAV but have never opened this tool. After ten minutes with your guide they should be able to:

- start a project, from nothing, from a study or from a saved file, and read its value;
- change the assumptions that matter and test them;
- compare the result with the market;
- save or export the work, and open it again.

Write the guide in Markdown to `QUICK_START.md` beside `index.html`, unless you were given another path. Then reply with the short report described at the end.

## 1. Read the file the right way

`index.html` is about 1.2 MB, roughly 340,000 tokens. You can't read it in one go, and you don't need to. It has three parts.

1. **The head and the CSS**, from the top to `</style>`. Skip it, apart from:
   - the `<title>`;
   - the two CSS sections that show how the layout changes on a phone, headed `/* ---------- Phones` and `/* ---------- Tabs: in the header on a laptop, along the bottom on a phone`. Their comments are enough; you don't need every rule.
2. **The page skeleton**, from `</style>` to the line that is just `<script>`, about 50 lines. Read all of it. It holds:
   - the header, with the product name and the **New or open** button;
   - the four tabs (`role="tab"`, `data-tab="inputs"`, `"dcf"`, `"comps"`, `"overview"`);
   - the value bar (`id="valuebar"`);
   - the start screen the page opens on (`#start`), and the screen that says why when it has no reference workbook to value with (`#fault`);
   - the panels each tab fills: `#inputs`, `#tinker` (the DCF tab), `#comps` and `#overview`;
   - the footer, with its **reference data**, **studies database** and **Checks** buttons.
3. **The JavaScript**: everything after that `<script>` line. The page is built from it, so the visible labels, the help text and the order of the panels are all here.

How to move through the JavaScript:

- **Get the map first.** List its section headers, the lines that start with `/* ---------- `, with `awk 'f && /\/\* ---------- /; /^<script>$/ {f=1}' index.html | cut -c1-160`. Each one names a part of the tool in plain words. The CSS has headers of the same shape; apart from the two above, skip them.
- **Never print whole lines blindly.** List the page's long lines with `awk 'length > 2000 {print NR}' index.html`. Whenever you print matching lines, cut them short (for example `cut -c1-300`).
- **The page holds no data of its own.** The prices, indices, tax laws, typical values, comparables and build outcomes are in one Excel workbook beside it, `reference/reference-data.xlsx`, which the page reads when it opens. It has a sheet for each table: `const REF_SHEETS` in the page names them and says what each one holds. If you need a count or a name from the workbook, print it a line a row with `node tools/build-reference.js --text | cut -c1-300` (this needs Playwright; any spreadsheet library reads the file too).
- **Read these places next.** They say what each tab holds, and in what order. Search for each name; if one has been renamed, search for the label you can see on the page instead.
  - The start screen: the section of that name. `startHTML` builds its three cards and the reference data under them, `studyListHTML` the list of studies, and `startGoHTML` the button back to a project this browser kept. `blankDeposit` holds what a blank project starts with, `newProject` and `openSteps` say what it opens on, and `formTable` makes the blank form a reader can fill in away from the page.
  - Tabs and their order: `function setTab` and the tab buttons in the skeleton.
  - The value bar: the "Value bar" section, `function renderTop`, `function stillNeeds` (what it says until the page can value the project), and `function exportMenu` (its export menu).
  - The Inputs tab:
    - `function renderInputs` gives the order of its panels;
    - `inputsBarHTML` builds the bar at the top, and `inputsFileHTML` the two file buttons inside it;
    - `basicsHTML` builds The basics, and `keysHTML` Key assumptions, which also lists what is still needed;
    - `const INPUT_COLS` gives the columns of the other groups and their headings;
    - `const SECTIONS` gives each group's title and fields;
    - the line that starts `const F = {` (search `^const F = {`) holds every field's label and help. Two other lines contain `const F =` inside functions; ignore them.
  - The studies to choose from: the "studies database" section (`loadStudyDb`). The studies themselves are not in `index.html`: each is a CSV file in `studies/` beside it, listed in `studies/index.csv`. For each, read its first 30 or so lines (the study's name, stage, date and what it found), not the whole file. The "A study as a table" section says how a study file is laid out, and how a reader makes one.
  - Price decks: `const DECKS` and `myDecks` (the decks you can choose).
  - The DCF tab:
    - `function renderTinker` gives the order of its panels;
    - then read each panel it names: `risksHTML`, `walkHTML`, `casesHTML`, `sensHTML`, `gridHTML`, `profileHTML`, `debtHTML` and `cashHTML`;
    - `const DIALS` holds the risks and `const WHATIF` the case moves.
  - The Comps tab: `function compsHTML` and `const COMP_KINDS`, then the panels it names: `compToolsHTML` (adding, importing and exporting comparables), `expertsHTML` (the independent experts' valuations in takeovers) and `buildsHTML` (how real builds came in against their estimates).
  - The Overview tab: `const overviewHTML` and the panels it names: `dealHTML` (which also holds `decksHTML`, the value on each price deck), `keyNumbersHTML`, `dilHTML`, `rangeHTML` and `retHTML`.
  - Downloads and files:
    - the "Downloads" section (`buildCSV`, `buildXLSX`, `buildPDF`);
    - the "One run" and "The run as a table" sections: `buildRunXLSX` saves the inputs on their own, `studyFile` saves a project as a study file, and `openFiles` opens an exported file again as the same project, a blank form filled in, or study files of the reader's own (`fileHolds` tells them apart, and `otherFile` says what a file is when it's none of them);
    - the "Export one chart or table" section, and `xpMenuHTML` (each panel's own export menu).
  - The reference workbook: the "reference workbook in use" section. `refPanelHTML` and `refButtonsHTML` show how a reader downloads it and uploads their own, `refLineHTML` says who then sees it, and `uploadRefBook` says what happens to one the page can't use.
  - Trust: the footer's two sheets. `function checksHTML` and `function runChecks` make the **Checks** sheet; `function dataHTML` and `liAssumptions` make the Data sheet, which the footer's **reference data** opens, and the assumptions it lists; the reference workbook is at its top.
- **Use the help text.** The help behind each "i" button is passed to `info(` as HTML. Those strings are the author's own explanations and the best source for what a panel means. Use what they say; don't copy their markup.
- **Open the page in a browser if you possibly can.** It is the surest way to get the labels and the order of the panels right. Serve its folder first, with `node tools/serve.js` (it prints the address), since a page opened as a file can't read its workbook or its studies, and only asks for a workbook; open it in a fresh browser profile (the page remembers edits in the browser). With Playwright and Chromium, for example:
  - load it 1280 pixels wide and look at the first screen, which is the start screen;
  - open the study it offers someone new, then click each of the four tabs in turn and list the panel titles you see;
  - go back to the start screen and start a blank project, to see what the page asks for first and where it says so;
  - do the same 375 pixels wide, in another fresh profile, to see the phone layout.

  If you can't open it, rely on the code.

If `README.md` sits beside the file, you may read it to understand features faster. But `index.html` decides: where the two differ, follow `index.html`, and don't describe anything you can't find in it.

## 2. What the guide contains

Use these sections, in this order. Keep the guide to 2,000 words or fewer, counted with `wc -w QUICK_START.md` (that count includes table pipes and list markers), so a reader can finish it in ten minutes. The limits on rows and terms below keep it within that.

1. **Title and one-line summary.** Use the product name from the page.
2. **What it does.** Three to five sentences on:
   - what it values, and for whom;
   - the methods it uses;
   - what it gives back.

   Include the page's own caveat that it is a screening tool, not investment advice, in the page's words.
3. **The screen at a glance.** A table with the columns *Area*, *What it shows* and *What you do there*, in six to eight rows. Cover the start screen, the header, the value bar, the four tabs and the footer.
4. **Your first ten minutes.** First, one sentence on each way of starting a project that the start screen offers. Then six to ten numbered steps, from opening the study it offers someone new to saving the run. Each step names the exact control, and what to look at after using it (for example, which figure on the value bar changes).
5. **The four tabs.** One short subsection per tab, in the page's order. Give each three to six bullets that name its panels as the page titles them and say what each one answers.
6. **Reading the numbers.** A glossary of ten to fourteen terms: the value bar's figures and the terms a newcomer meets first, for example risked and unrisked value, risk settings, a case, a price deck, the valuation date, and the source labels on inputs. One or two sentences each, as the page defines them.
7. **Saving, sharing and exporting.** Cover:
   - what the browser keeps, and how to get back to it;
   - the export menu and its formats;
   - which exported files open again in the page, how to open one, and that it can be changed in Excel first;
   - each panel's own export.
8. **Reference data, checks and limits.** Cover:
   - the reference workbook: what it holds, how to download it, change it and upload it, what the page does with a cell it can't use, and who sees an uploaded one;
   - the built-in checks and the data sources;
   - the dates and the basis the page states: the date cash flows are discounted to, the money its figures are in (for example, real US dollars at one stated month's prices), and how recent its market data is;
   - the limits it states.
9. **Where to find it.** A table of task and place, in eight to twelve rows, for example "Change the discount rate" and where you do it.

## 3. Accuracy rules

- **Use only the file.** Everything in the guide must come from `index.html`, or from the workbook and the studies it reads. Don't add features, figures, sources or advice from general knowledge.
- **No invented numbers.** Use a figure (a count, a date, a percentage) only if you found it in the file; otherwise leave it out. Don't quote valuation results, such as a project's NAV: they change with the data and with the user's inputs.
- **Counts you make yourself are allowed**, such as the number of risks or of example projects, if you counted the entries in the code. If the page's own text gives a different count, use neither: list both under "Notes for the author".
- **What bold is for.** Bold marks words the reader will see on the page: control labels, tab and panel titles, menu items, and the terms your glossary defines. Write each exactly as the page shows it, including capitals and ellipses: **New or open**, not "the start button"; **Find an input**, not "the search box". Bold a label the first time it appears in a section, not every time. Use bold for nothing else: if a step or a bullet needs a lead-in in your own words, put it in italics.
- **Check each bold item before you keep it.** Search the file for every bold item in your draft. You must find it as visible text: in the markup, in a template string or in an `info(` text. If you can't, remove it, or describe the control without naming it. A glossary term the page uses only in running text still passes; a term the page never uses doesn't belong in the glossary. A label built while the page runs, with a number inside (such as a count of changes), can be written with the number as N.
- **What only the code shows.** You may describe behaviour that the page doesn't state but the code makes plain, such as what it keeps in the browser, if it helps a first-time user. Say it plainly, without code words, and list each such statement in your report so the author can confirm it.
- **Phone and laptop.** Say that the page behaves differently on a phone and on a laptop only if the file shows it: in the two CSS sections named in part 1, or in what you saw at both widths in the browser.
- **No code in the guide.** Say what a control does, not how the code does it: no function names, ids or CSS classes.
- **Don't guess.** If something is unclear, such as a label you can't place or two parts that seem to disagree, leave it out of the guide and list it under "Notes for the author" in your report.
- **Match the page's voice.** British spelling, plain words, short sentences, second person.

## 4. Before you finish

1. Re-read the draft against the section list, the limits on rows and terms, and the word count by `wc -w`.
2. Check every bold item and every number against the file once more.
3. Reply with:
   - the path of the guide and its word count by `wc -w`;
   - the bold items you checked, and any you removed;
   - the numbers you used, and where each came from: a constant, a function, a quoted string, or a count you made (say what you counted);
   - each statement you made from the code alone;
   - your "Notes for the author": labels you couldn't place, and places where the page disagrees with itself.
