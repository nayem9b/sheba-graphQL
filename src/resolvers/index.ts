import { IResolvers } from '@graphql-tools/utils';
import { merge } from 'lodash';
import { userResolvers } from './user';
import { authResolvers } from './auth';

const resolverMap: IResolvers = {
  Query: {},
  Mutation: {}
};

export const resolvers = merge(
  resolverMap,
  userResolvers,
  authResolvers
) as IResolvers;
