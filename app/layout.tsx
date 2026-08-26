import './globals.css';
import React from 'react';

export const metadata = {
  title: 'Birthday Billboard',
  description: 'Book your birthday billboard slot!',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
