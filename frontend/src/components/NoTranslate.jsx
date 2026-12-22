// Marks data (addresses, prices, phone numbers, IDs) that browser translators such as
// Chrome's Google Translate must leave alone. Translators replace text nodes with their own
// <font> elements, so React can no longer update them; inside translate="no" the text stays
// React's own and always shows the current value.
// Background: https://github.com/facebook/react/issues/11538
const NoTranslate = ({ children, className }) => (
  <span translate="no" className={className}>{children}</span>
);

// For antd Table columns: render: noTranslate
export const noTranslate = (value) => <NoTranslate>{value}</NoTranslate>;

export default NoTranslate;
