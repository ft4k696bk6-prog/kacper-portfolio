// Reserve the taller text in both perspectives. Only the current wording
// is a text node, so assistive tech and crawlers see a single heading.
export function Line({ value, other }: { value: string; other: string }) {
  return <span className="copy-line" data-other={other}><span data-decode>{value}</span></span>
}
