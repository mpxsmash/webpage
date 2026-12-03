import { defineConfig, loadEnv, type Plugin, type ViteDevServer } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * En producción, Vercel sirve `api/*.ts` como funciones serverless.
 * En `pnpm dev` no existe Vercel, así que este plugin monta las mismas
 * funciones como middleware de Vite para que el desarrollo local sea igual.
 */
function vercelApiInDev(): Plugin {
  return {
    name: 'vercel-api-in-dev',
    configureServer(server: ViteDevServer) {
      server.middlewares.use('/api/', async (req, res) => {
        try {
          const url = new URL(req.originalUrl ?? req.url ?? '/', 'http://localhost');
          const route = url.pathname.replace(/^\/api\//, '').replace(/[^a-z0-9-]/gi, '');
          const mod = (await server.ssrLoadModule(`/api/${route}.ts`)) as {
            GET?: (request: Request) => Promise<Response>;
          };
          if (!mod.GET) {
            res.statusCode = 405;
            res.end();
            return;
          }
          const response = await mod.GET(new Request(url));
          res.statusCode = response.status;
          response.headers.forEach((value, key) => res.setHeader(key, value));
          res.end(await response.text());
        } catch (error) {
          server.config.logger.error(String(error));
          res.statusCode = 500;
          res.end(JSON.stringify({ error: 'dev_api_error' }));
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  // Expone STARTGG_TOKEN (sin prefijo VITE_, así nunca llega al navegador) a las funciones de /api.
  Object.assign(process.env, loadEnv(mode, process.cwd(), ''));
  return {
    plugins: [react(), vercelApiInDev()],
  };
});
