import resolve from '@rollup/plugin-node-resolve';
import commonjs from '@rollup/plugin-commonjs';
import { terser } from 'rollup-plugin-terser';

export function createConfig(inputPath, outputPath, name) {
  return {
    input: inputPath,
    output: {
      file: outputPath,
      format: 'umd',
      name: name,
      sourcemap: true,
    },
    plugins: [
      resolve({
        browser: true,
        preferBuiltins: false,
      }),
      commonjs(),
      terser(),
    ],
    external: [],
    onwarn: (warning, warn) => {
      // Suppress certain warnings
      if (warning.code === 'THIS_IS_UNDEFINED') return;
      if (warning.code === 'CIRCULAR_DEPENDENCY') return;
      warn(warning);
    }
  };
}

export function createPdfConfig(version, tempDir) {
  const inputPath = `${tempDir}/extracted/build/pdf.mjs`;
  const outputPath = `build/pdf.umd.js`;
  return createConfig(inputPath, outputPath, 'pdfjsLib');
}

export function createWorkerConfig(version, tempDir) {
  const inputPath = `${tempDir}/extracted/build/pdf.worker.mjs`;
  const outputPath = `build/pdf.worker.umd.js`;
  return createConfig(inputPath, outputPath, 'pdfjsWorker');
}