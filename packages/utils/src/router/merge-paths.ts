const SLASH_CHAR_CODE = 47;

export function mergePaths(...paths: readonly string[]): string {
  let result = '';

  for (const path of paths) {
    let start = 0;
    let end = path.length;

    // Trim leading slashes.
    while (start < end && path.charCodeAt(start) === SLASH_CHAR_CODE) {
      start++;
    }

    // Trim trailing slashes.
    while (end > start && path.charCodeAt(end - 1) === SLASH_CHAR_CODE) {
      end--;
    }

    // Skip empty or slash-only segments.
    if (start === end) {
      continue;
    }

    // Insert a separator between normalized segments.
    if (result.length > 0) {
      result += '/';
    }

    // Append the normalized path segment.
    result += path.slice(start, end);
  }

  // Always return an absolute path.
  return result.length === 0 ? '/' : `/${result}`;
}
