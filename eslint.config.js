import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  { ignores: ['dist', 'node_modules', 'src-tauri'] },
  js.configs.recommended,
  tseslint.configs.recommended,
  {
    files: ['src/**/*.{ts,tsx,js}'],
    languageOptions: { globals: globals.browser },
    plugins: { 'react-hooks': reactHooks, 'react-refresh': reactRefresh },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
    },
  },
  // Component của shadcn xuất kèm biến thể kiểu dáng, đó là quy ước của thư viện.
  { files: ['src/components/ui/**'], rules: { 'react-refresh/only-export-components': 'off' } },
  { files: ['test/**', '*.config.{js,ts}'], languageOptions: { globals: globals.node } },
  // Thẻ HTML chỉ viết trong components/common (và ui); nơi khác dùng component chung. SVG thì được.
  {
    files: ['src/**/*.tsx'],
    ignores: ['src/components/common/**', 'src/components/ui/**'],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector:
            'JSXOpeningElement > JSXIdentifier.name[name=/^(a|article|aside|b|br|button|code|details|div|em|footer|form|h[1-6]|header|hr|i|img|input|kbd|label|li|main|nav|ol|option|p|pre|section|select|small|span|strong|summary|table|tbody|td|textarea|th|thead|tr|ul)$/]',
          message: "Use a component from '@/components/common' instead of a raw HTML element.",
        },
      ],
    },
  },
  { rules: { 'max-lines': ['error', 150] } },
  prettier,
);
