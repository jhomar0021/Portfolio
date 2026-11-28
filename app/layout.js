import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/instrument-sans";
import "./globals.css";

export const metadata = {
  title: "Jhomar Altesin | CRM Automation Specialist & Full Stack Developer",
  description:
    "Jhomar Altesin builds websites, CRM integrations and automated customer journeys with GoHighLevel, WordPress and APIs.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
