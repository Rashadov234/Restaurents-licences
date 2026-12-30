// Line icons for the links at the top. Size and colour come from navigation.css.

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
  kinds: (
    <Icon>
      <path d="M7 3v18M4 3v5a3 3 0 0 0 6 0V3M17 21V3c-3 2-4 6-4 10h4" />
    </Icon>
  ),
  places: (
    <Icon>
      <path d="M12 21s7-6.5 7-11.5a7 7 0 0 0-14 0C5 14.5 12 21 12 21z" />
      <circle cx="12" cy="9.5" r="2.5" />
    </Icon>
  ),
  stars: (
    <Icon>
      <path d="M12 3l2.7 5.8 6.3.8-4.6 4.4 1.2 6.3L12 17.2 6.4 20.3l1.2-6.3L3 9.6l6.3-.8z" />
    </Icon>
  ),
  landlords: (
    <Icon>
      <path d="M3 11l9-8 9 8M6 9v12h12V9M10 21v-6h4v6" />
    </Icon>
  ),
  registry: (
    <Icon>
      <path d="M4 5h16M4 10h16M4 15h16M4 20h16" />
    </Icon>
  ),
};
