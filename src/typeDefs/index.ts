import { gql } from 'graphql-tag';
import { readFileSync } from 'fs';
import { join } from 'path';

// Load all type definitions from .graphql files
const typeDefs = gql`
  ${readFileSync(join(__dirname, 'user.graphql'), 'utf-8')}
  ${readFileSync(join(__dirname, 'auth.graphql'), 'utf-8')}
`;

export default typeDefs;
