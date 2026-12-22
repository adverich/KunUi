import { defineConfig } from 'vite'
import path from "path";
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
import vueDevTools from 'vite-plugin-vue-devtools'
import dts from 'vite-plugin-dts'
import fs from 'fs';

/**
 * Plugin para copiar archivos de documentación al directorio dist
 */
function copyDocsPlugin() {
  return {
    name: 'copy-docs-plugin',
    writeBundle() {
      // Copiar AGENTS.md al directorio dist
      const srcAgents = path.resolve(import.meta.dirname, 'AGENTS.md');
      const destAgents = path.resolve(import.meta.dirname, 'dist', 'AGENTS.md');
      
      if (fs.existsSync(srcAgents)) {
        fs.copyFileSync(srcAgents, destAgents);
        console.log('✓ AGENTS.md copiado a dist/AGENTS.md');
      }

      // Copiar README.md al directorio dist
      const srcReadme = path.resolve(import.meta.dirname, 'README.md');
      const destReadme = path.resolve(import.meta.dirname, 'dist', 'README.md');
      
      if (fs.existsSync(srcReadme)) {
        fs.copyFileSync(srcReadme, destReadme);
        console.log('✓ README.md copiado a dist/README.md');
      }

      // Copiar theme.css fuente + compat para apps con Tailwind v4 propio
      const stylesDir = path.resolve(import.meta.dirname, 'src', 'styles');
      const distDir = path.resolve(import.meta.dirname, 'dist');
      for (const file of ['theme.css', 'compat-oklch.css', 'compat-alpha.css']) {
        const src = path.join(stylesDir, file);
        if (fs.existsSync(src)) {
          fs.copyFileSync(src, path.join(distDir, file));
          console.log(`✓ ${file} copiado a dist/${file}`);
        }
      }

      // Emitir dist/components.css sin bloques @layer de Tailwind
      const fullCssPath = path.join(distDir, 'adverich-kun-ui.css');
      if (fs.existsSync(fullCssPath)) {
        const css = fs.readFileSync(fullCssPath, 'utf-8');
        let out = '';
        let i = 0;
        while (i < css.length) {
          if (css.startsWith('@layer ', i) || css.startsWith('@layer{', i)) {
            const semi = css.indexOf(';', i);
            const open = css.indexOf('{', i);
            if (semi !== -1 && (open === -1 || semi < open)) {
              i = semi + 1;
              continue;
            }
            if (open !== -1) {
              let depth = 0;
              let j = open;
              while (j < css.length) {
                if (css[j] === '{') depth++;
                else if (css[j] === '}') {
                  depth--;
                  if (depth === 0) {
                    i = j + 1;
                    break;
                  }
                }
                j++;
              }
              continue;
            }
          }
          out += css[i++];
        }
        fs.writeFileSync(path.join(distDir, 'components.css'), out.trim() + '\n');
        console.log('✓ components.css generado sin @layer');
      }

      // Emitir dist/components/<Nombre>/index.js y dist/components/index.js
      const componentsDistDir = path.join(distDir, 'components');
      if (fs.existsSync(componentsDistDir)) {
        const entries = fs.readdirSync(componentsDistDir, { withFileTypes: true })
          .filter((d) => d.isDirectory())
          .map((d) => d.name)
          .sort();
        const barrelLines = [];
        for (const name of entries) {
          const compEntryDir = path.join(componentsDistDir, name, 'src', 'components');
          if (!fs.existsSync(compEntryDir)) continue;
          const vueJs = fs.readdirSync(compEntryDir).find((f) => f.endsWith('.vue.js') || f === `${name}.js`);
          if (!vueJs) continue;
          const entryIndex = path.join(componentsDistDir, name, 'index.js');
          fs.writeFileSync(entryIndex, `export { default } from './src/components/${vueJs}';\nexport { default as ${name} } from './src/components/${vueJs}';\n`);
          barrelLines.push(`export { default as ${name} } from './${name}/index.js';`);
        }
        if (barrelLines.length > 0) {
          fs.writeFileSync(path.join(componentsDistDir, 'index.js'), barrelLines.join('\n') + '\n');
          console.log(`✓ components/index.js generado (${barrelLines.length} componentes)`);
        }
      }
    }
  };
}

export default defineConfig({
  plugins: [
    vue(),
    tailwindcss(),
    vueDevTools(),
    dts({
      entryRoot: 'src',
      outDir: 'dist',
      tsconfigPath: './tsconfig.json',
      include: ['src'],
      exclude: ['src/test'],
      copyDtsFiles: true,
    }),
    copyDocsPlugin(),
  ],
  build: {
    lib: {
      entry: path.resolve(import.meta.dirname, 'src/index.ts'),
      name: 'KunUI',
      formats: ['es'],
      fileName: (format) => `kun-ui.${format}.js`,
    },
    rollupOptions: {
      external: ['vue', 'vue-router', '@iconify/vue'],
      output: {
        globals: {
          vue: 'Vue',
          'vue-router': 'VueRouter',
        },
        preserveModules: true,
        preserveModulesRoot: 'src',
        entryFileNames: '[name].js',
      },
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src')
    },
    dedupe: ['vue']
  },

  server: {
    host: true,
    cors: true,
    strictPort: false,
    port: 5170,
  },
})
