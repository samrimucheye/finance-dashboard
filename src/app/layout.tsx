import type { Metadata } from "next";
import "./globals.css";
import { ApolloClientProvider } from "@/lib/apolo-client";

export const metadata: Metadata = {
  title: "Finance Dashboard",
  description: "Manage personal finances with GraphQL CRUD",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <ApolloClientProvider>{children}</ApolloClientProvider>
      </body>
    </html>
  );
}
