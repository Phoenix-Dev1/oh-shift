const TINTS = ["#FFC79C", "#BFE0FF", "#FFE08A", "#CDBDF2", "#FFB9B0", "#BDE5D8"];

// From the name, so a person has the same color on every page.
const tintOf = (name: string) =>
  TINTS[[...name].reduce((sum, char, i) => sum + char.charCodeAt(0) * (i + 1), 0) % TINTS.length];

const Avatar = ({ name }: { name: string }) => (
  <span
    aria-hidden="true"
    style={{ background: tintOf(name) }}
    className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-[13px] font-semibold text-midnight"
  >
    {name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join("")}
  </span>
);

export default Avatar;
