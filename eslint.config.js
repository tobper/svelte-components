import js from '@eslint/js'
import stylistic from '@stylistic/eslint-plugin'
import svelte from 'eslint-plugin-svelte'
import { defineConfig, includeIgnoreFile } from 'eslint/config'
import globals from 'globals'
import path from 'node:path'
import ts from 'typescript-eslint'

const gitignorePath = path.resolve(import.meta.dirname, '.gitignore')

export default defineConfig(
	includeIgnoreFile(gitignorePath),
	js.configs.recommended,
	ts.configs.recommended,
	// ts.configs.recommendedTypeChecked,
	svelte.configs.recommended,
	{
		plugins: {
			'@stylistic': stylistic
		}
	},
	{
		languageOptions: {
			parserOptions: {
				projectService: true
			},
			globals: {
				...globals.browser,
				...globals.node
			}
		},
		rules: {
			// Allow dangling commas to make git diffs easier
			'comma-dangle': 'off',
			// typescript-eslint strongly recommend that you do not use the no-undef lint rule on TypeScript projects.
			// see: https://typescript-eslint.io/troubleshooting/faqs/eslint/#i-get-errors-from-the-no-undef-rule-about-global-variables-not-being-defined-even-though-there-are-no-typescript-errors
			'no-undef': 'off',
			// Disable semi colons
			'semi': ['error', 'never'],
			// Use single quotes for strings
			'quotes': ['error', 'single', {
				allowTemplateLiterals: true
			}],
			// This reports false positives which is hard to get rid of without turning off the rule
			// https://github.com/sveltejs/eslint-plugin-svelte/issues/1353
			'svelte/no-navigation-without-resolve': 'off',
			// This just adds noise to code.
			// https://sveltejs.github.io/eslint-plugin-svelte/rules/prefer-svelte-reactivity/
			'svelte/prefer-svelte-reactivity': 'off',
			'@stylistic/member-delimiter-style': [
				'error',
				{
					'multiline': {
						'delimiter': 'none', // No semicolon or comma
						// 'requireLast': false // No delimiter at the end
					},
					'singleline': {
						'delimiter': 'semi', // Use commas in single-line interfaces
						// 'requireLast': false
					}
				}
			],
		}
	},
	{
		files: [
			'**/*.svelte',
			'**/*.svelte.ts'
		],
		languageOptions: {
			parserOptions: {
				extraFileExtensions: ['.svelte'],
				parser: ts.parser,
				projectService: true,
			}
		}
	}
)
