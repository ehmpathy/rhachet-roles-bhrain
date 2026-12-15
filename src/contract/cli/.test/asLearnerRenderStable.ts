/**
 * .what = a render with its volatile spans masked: temp repo paths, walk ids, dates, and measured
 *         minute figures
 * .why = a temp repo path names the host, the checkout, and the instant a fixture was built; an id
 *        and a date name the instant a run happened; a measured idle rounds a clock that ticks
 *        while a loaded box runs the suite. the rest of a render is the contract
 * .note = three spans stay literal, since none ticks: a threshold (`more than 10m`, a constant
 *         the line compares against, so a mask would erase the comparison it exists to show), a
 *         cadence (`every 30m`, a constant read from the env), and an hour figure (`4h`), which
 *         the fixtures seed hours apart, so it rounds the same on any box
 */
export const asLearnerRenderStable = (input: { text: string }): string =>
  input.text
    .replace(/\/[^\s'"]*\/\.temp\/[^\s'"/]+/g, '<repo>')
    .replace(/v\d{4}_\d{2}_\d{2}\.\d+/g, '<id>')
    .replace(/\d{4}-\d{2}-\d{2}/g, '<date>')
    .replace(/(?<!more than |every )\b\d+(\.\d+)?m\b/g, '<n>m');
