export function match<T, K extends PropertyKey>(
	patterns: Record<K, T>
): (value: K) => T

export function match<T, K extends PropertyKey>(
	value: K,
	patterns: Record<K, T>
): T

export function match<T, K extends PropertyKey>(
	...args:
		| [Record<K, T>]
		| [K, Record<K, T>]
) {
	if (args.length === 1)
		return (value: K) => match(value, ...args)

	const [ value, patterns] = args

	return patterns[value]
}
