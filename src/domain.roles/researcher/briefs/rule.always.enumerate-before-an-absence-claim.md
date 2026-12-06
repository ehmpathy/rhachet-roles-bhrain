# rule.always.enumerate-before-an-absence-claim

## .what

> **you are about to write *"X is not there"* — not on the page, not in the docs, not public →
> open every expander and read the authoritative enumeration first. otherwise write *"i could not
> find X"*, and say what you tried.**

a failed search, a guessed path, a silent index, or an unexpanded page is a **lower bound**, never
a census.

## .what each check proves

| you did | it proves |
|---|---|
| guessed a url → 404 | that **path** is wrong |
| searched → no hit | that **query** missed |
| read `/llms.txt`, a nav, a readme toc → no mention | that **index** omits it |
| read a page's text with its expanders shut → no mention | that the **visible** text omits it |
| opened every expander, then read the page → no mention | the **page** omits it |
| read the **authoritative enumeration** → no entry | it is **absent** |

the authoritative enumeration is the artifact whose declared job is to list everything:
`sitemap.xml` · an api reference index · a package manifest · an openapi spec · a repo tree.

## .open the expanders — a playbook

help centers, docs sites, and faqs fold their key sentences into accordions. a read of
`innerText` before the expand shows the same false absence a summary shows.

```ts
// .play/temporary/v2026_10_12.sqs-retry-v1-q5.expand-all-then-read.play.ts
// the page is typed inline and no `document` is touched, so no package or dom lib is needed
export const action = async (input: {
  page: {
    goto: (url: string) => Promise<unknown>;
    waitForLoadState: (state: 'load') => Promise<void>;
    locator: (selector: string) => {
      count: () => Promise<number>;
      nth: (index: number) => { click: (options: { timeout: number }) => Promise<void> };
    };
    url: () => string;
    innerText: (selector: string) => Promise<string>;
  };
}) => {
  const target = 'https://support.google.com/google-ads/answer/2375433';
  await input.page.goto(target);
  await input.page.waitForLoadState('load');

  // every fold still shut and on screen: a shut <details> opens via its summary. a link is no
  // fold — a click on it would leave the page
  const getShut = () =>
    input.page.locator(
      'details:not([open]) > summary:visible, [aria-expanded="false"]:not(a[href]):visible',
    );

  // the page the expand starts from; a click that navigates anyway shows up as a new url
  const urlExpandFrom = input.page.url();

  // re-query before each click: an opened fold leaves the set, a nested one joins it. a locator
  // is lazy, so a handle held across clicks would point at whichever fold now sits at its index
  const openFrom = async (skipped: number, clicks: number): Promise<void> => {
    if (clicks >= 200 || (await getShut().count()) <= skipped) return;
    // a covered toggle (a cookie banner, an overlay) fails in 2s and is stepped past; `shut` counts it
    const opened = await getShut()
      .nth(skipped)
      .click({ timeout: 2000 })
      .then(() => true, () => false);
    return openFrom(opened ? skipped : skipped + 1, clicks + 1);
  };
  await openFrom(0, 0);

  // what stayed shut; above zero, the read is partial and licenses no absence
  const shut = await getShut().count();

  // read the page as a human would, now unfolded; the url last, so it vouches for the text
  const text = await input.page.innerText('body');
  return { target, urlExpandFrom, url: input.page.url(), shut, text };
};
```

🔴 **`url` other than `urlExpandFrom` means a click navigated, and `text` is another page's.** a
host check alone passes it, since a new path on one host reads as a redirect. do not quote it:
narrow `getShut` past the toggle that navigated, and run again.

🔴 **`shut` above zero means the page was not fully opened.** a cookie banner or an overlay covers a
toggle; dismiss it and run again, or write *"i could not find X"* and name the folds that stayed
shut. a site whose folds carry neither `<details>` nor `aria-expanded` needs its own selector:
read the snapshot, then add that site's fold class to `getShut`.

🟡 `[aria-expanded="false"]` also matches a nav menu, a language picker, or a cookie *"manage"*
button. where `shut` counts those, scope `getShut` to the content (`main [aria-expanded="false"]`).
an accordion that shuts one fold as it opens the next never reaches zero: click and read each
fold in turn.

```sh
rhx browser.action --session v2026_10_12.sqs-retry-v1-q5 --play .play/temporary/v2026_10_12.sqs-retry-v1-q5.expand-all-then-read.play.ts
```

## .why

a measured case, 2026-10-06, `support.google.com/google-ads/answer/2375433` (us view): the page's
text with no expanders opened held no mention of prepaid cards. with every `.zippy`,
`[aria-expanded="false"]`, and `<details>` opened, it held the sentence that answered the question:
google does not accept prepaid cards for postpay.

⇒ the browser was used, the page was the real page, and the read was still a false absence. the
tool was right; the read was shallow.

## .the cues — when → then

| when… | then… |
|---|---|
| 🔴 you are about to write *"the page does not mention X"* | open every expander, then re-read |
| 🔴 you are about to write *"X is not public"* / *"there is no X"* | read the authoritative enumeration first |
| the expand playbook returns `url` other than `urlExpandFrom` | a click navigated; the text is another page's. narrow `getShut`, run again |
| the expand playbook returns `shut` above zero | the read is partial. dismiss the overlay and run again, or write *"i could not find X"* |
| a guessed url 404s | the path is wrong. it says naught of the page |
| `/llms.txt`, a nav, or a toc omits it | that index omits it. read `sitemap.xml` |
| a search in the browser returns no hit | that query missed. try the enumeration, or another query |
| no enumeration exists | write *"i could not find X"*, with the tool and the paths tried |
| the enumeration is read in full and has no entry | the absence **is** licensed — cite the enumeration, its size, and the date |

🟡 the rule gates absence on evidence; it never forbids a true absence.

## .enforcement

- an absence claim from a page read with its expanders shut = **blocker**
- an absence claim from a 404, a search miss, or a partial index alone = **blocker**
- *"could not find"* with no tool and no paths tried = **nitpick**

## .see also

- `rule.always.reuse-pavement-before-improvise` (learner) — its `grepsafe` clause is this rule's
  specialization for local files: a tool's silence has two causes
- `rule.forbid.spray-and-pray-urls` — the conduct half: do not make the guess at all
- `rule.forbid.render-artifacts-as-facts` — the peer for a value, where this one is for an absence
- `rule.always.escalate-bot-walls-headful-then-human` — a walled page licenses no absence at all
- `rule.require.headful-browser-for-web-search` — zero hits from a headless search are a bot filter
