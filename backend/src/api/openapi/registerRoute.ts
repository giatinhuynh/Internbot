import type { IRouter, RequestHandler } from 'express';
import type { ZodOpenApiOperationObject } from 'zod-openapi';
import { registerPath } from './registry';

type HttpMethod = 'get' | 'post' | 'put' | 'patch' | 'delete';

interface RouteDefinition extends Omit<ZodOpenApiOperationObject, 'responses'> {
  middleware?: RequestHandler[];
  handler: RequestHandler;
  responses: ZodOpenApiOperationObject['responses'];
}

/**
 * Registers a route in both Express and OpenAPI in a single call.
 * Accepts Express app or Router.
 */
export function registerRoute(
  router: IRouter,
  method: HttpMethod,
  path: string,
  def: RouteDefinition,
): void {
  const { middleware = [], handler, ...openApiConfig } = def;

  registerPath(method, path, openApiConfig);

  router[method](path, ...middleware, handler);
}
