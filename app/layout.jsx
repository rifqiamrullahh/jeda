import "@fontsource-variable/plus-jakarta-sans/index.css";
import "./style.css";
export const metadata = { title: "Jeda · Satu hari demi satu hari" };
export default function Layout({ children }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
