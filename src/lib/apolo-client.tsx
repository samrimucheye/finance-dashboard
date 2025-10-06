"use client";

import { ApolloClient, InMemoryCache, HttpLink, ApolloProvider } from "@apollo/client";
import React from "react";

const client = new ApolloClient({
  link: new HttpLink({ uri: "/api/graphql", fetch }),
  cache: new InMemoryCache(),
});

export function ApolloClientProvider({ children }: { children: React.ReactNode }) {
  return <ApolloProvider client={client}>{children}</ApolloProvider>;
}
