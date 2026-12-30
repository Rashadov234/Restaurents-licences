// Line icons for the links under the banner. Size and colour come from navigation.css.

const Icon = ({ children }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    {children}
  </svg>
);

export const SECTION_ICONS = {
  years: (
    <Icon>
      <path d="M4 20V10M10 20V4M16 20v-7M21 20H3" />
    </Icon>
  ),
  kindsAndStars: (
    <Icon>
      <path d="M4 4v16M4 7h13M4 12h16M4 17h9" />
    </Icon>
  ),
  landlords: (
    <Icon>
      <path d="M3 11l9-8 9 8M6 9v12h12V9M10 21v-6h4v6" />
    </Icon>
  ),
};
