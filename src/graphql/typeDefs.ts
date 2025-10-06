import { gql } from "graphql-tag";

export const typeDefs = gql`
  scalar Date

  enum TxType {
    INCOME
    EXPENSE
  }

  type Transaction {
    id: ID!
    date: String!
    description: String!
    category: String!
    amount: Float!
    type: TxType!
  }

  input TransactionInput {
    date: String!
    description: String!
    category: String!
    amount: Float!
    type: TxType!
  }

  type Summary {
    income: Float!
    expense: Float!
    balance: Float!
  }

  type Query {
    transactions(
      search: String
      category: String
      type: TxType
    ): [Transaction!]!
    transaction(id: ID!): Transaction
    summary: Summary!
    categories: [String!]!
  }

  type Mutation {
    createTransaction(input: TransactionInput!): Transaction!
    updateTransaction(id: ID!, input: TransactionInput!): Transaction!
    deleteTransaction(id: ID!): Boolean!
    upsertCategory(name: String!): [String!]! # manage custom categories
  }
`;
