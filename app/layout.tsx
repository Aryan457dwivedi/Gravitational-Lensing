export const metadata = {
  title: "Event Horizon Singularity",
  description: "Cinematic black hole gravitational lensing simulation",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body style={{ margin: 0, background: "#000" }}>
        {children}
      </body>
    </html>
  );
}
