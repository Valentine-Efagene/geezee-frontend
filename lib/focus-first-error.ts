/** After a failed submit, take the shopper to the first field with an error. Field ids are `prefix + key`. */
export function focusFirstError(errors: Record<string, string>, prefix = "") {
  const first = Object.keys(errors)[0];
  // Wait for the error to be on the page, so it is read out with the field.
  if (first) {
    requestAnimationFrame(() =>
      document.getElementById(`${prefix}${first}`)?.focus(),
    );
  }
}
