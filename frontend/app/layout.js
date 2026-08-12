import NavbarWrapper from "../components/NavbarWrapper";
import "./globals.css";

export const metadata = {
  title: "MeetupSync",
  description: "Meetup event management application",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <NavbarWrapper />

        {children}
      </body>
    </html>
  );
}