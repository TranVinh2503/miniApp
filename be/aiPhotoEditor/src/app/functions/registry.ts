import { pingInputSchema, pingOutputSchema } from './schemas/ping.js';
import { pingHandler } from './handlers/ping.js';
import type { FunctionDef } from './types.js';
import {
  categoryCreateInput,
  categoryCreateOutput,
  categoryUpdateInput,
  categoryUpdateOutput,
  categoryDeleteInput,
  categoryDeleteOutput,
  categoryListInput,
  categoryListOutput
} from './schemas/category.js';
import {
  productCreateInput,
  productCreateOutput,
  productUpdateInput,
  productUpdateOutput,
  productDeleteInput,
  productDeleteOutput,
  productListByCategoryInput,
  productListByCategoryOutput
} from './schemas/product.js';
import {
  categoryCreateHandler,
  categoryUpdateHandler,
  categoryDeleteHandler,
  categoryListHandler
} from './handlers/category.js';
import {
  productCreateHandler,
  productUpdateHandler,
  productDeleteHandler,
  productListByCategoryHandler
} from './handlers/product.js';

const defs: FunctionDef<any, any>[] = [
  {
    name: 'ping',
    version: 'v1',
    inputSchema: pingInputSchema,
    outputSchema: pingOutputSchema,
    handler: pingHandler
  },
  // category.*
  { name: 'category.create', version: 'v1', inputSchema: categoryCreateInput, outputSchema: categoryCreateOutput, handler: categoryCreateHandler },
  { name: 'category.update', version: 'v1', inputSchema: categoryUpdateInput, outputSchema: categoryUpdateOutput, handler: categoryUpdateHandler },
  { name: 'category.delete', version: 'v1', inputSchema: categoryDeleteInput, outputSchema: categoryDeleteOutput, handler: categoryDeleteHandler },
  { name: 'category.list', version: 'v1', inputSchema: categoryListInput, outputSchema: categoryListOutput, handler: categoryListHandler },
  // product.*
  { name: 'product.create', version: 'v1', inputSchema: productCreateInput, outputSchema: productCreateOutput, handler: productCreateHandler },
  { name: 'product.update', version: 'v1', inputSchema: productUpdateInput, outputSchema: productUpdateOutput, handler: productUpdateHandler },
  { name: 'product.delete', version: 'v1', inputSchema: productDeleteInput, outputSchema: productDeleteOutput, handler: productDeleteHandler },
  { name: 'product.listByCategory', version: 'v1', inputSchema: productListByCategoryInput, outputSchema: productListByCategoryOutput, handler: productListByCategoryHandler }
];

function keyOf(name: string, version: string) {
  return `${name}:${version}`;
}

const map = new Map<string, FunctionDef<any, any>>();
for (const d of defs) {
  map.set(keyOf(d.name, d.version), d);
}

export function getFunctionDef(name: string, version: string): FunctionDef<any, any> | undefined {
  return map.get(keyOf(name, version));
}

export function listFunctions(): Array<Pick<FunctionDef<any, any>, 'name' | 'version'>> {
  return defs.map(d => ({ name: d.name, version: d.version }));
}
