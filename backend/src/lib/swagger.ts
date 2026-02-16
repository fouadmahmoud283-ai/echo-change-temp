import swaggerUi from 'swagger-ui-express';
import { Express } from 'express';
import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Setup Swagger UI documentation
 */
export function setupSwagger(app: Express): void {
  // Try multiple paths to find openapi.json
  const possiblePaths = [
    path.join(__dirname, '../openapi.json'),
    path.join(__dirname, '../../openapi.json'),
    path.join(process.cwd(), 'src/openapi.json'),
    path.join(process.cwd(), 'openapi.json'),
  ];
  
  const swaggerPath = possiblePaths.find(p => fs.existsSync(p));
  
  if (swaggerPath) {
    const swaggerDocument = JSON.parse(fs.readFileSync(swaggerPath, 'utf8'));
    
    // Update server URL based on environment
    const port = process.env.PORT || 3000;
    const host = process.env.HOST || 'localhost';
    swaggerDocument.servers = [
      {
        url: `http://${host}:${port}`,
        description: process.env.NODE_ENV === 'production' ? 'Production server' : 'Development server'
      }
    ];
    
    app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument, {
      customCss: '.swagger-ui .topbar { display: none }',
      customSiteTitle: 'API Documentation',
      swaggerOptions: {
        persistAuthorization: true,
        displayRequestDuration: true,
        filter: true,
        showExtensions: true,
      }
    }));
    
    // Serve raw OpenAPI spec
    app.get('/api-docs/openapi.json', (req, res) => {
      res.json(swaggerDocument);
    });
    
    console.log(`📚 API docs available at http://${host}:${port}/api-docs`);
  } else {
    console.warn('⚠️ OpenAPI spec not found. API docs disabled.');
    console.warn('   Searched paths:', possiblePaths.join(', '));
  }
}
