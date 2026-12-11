/**
 * Host half of dsh-glassbox.
 *
 * The plugin works entirely in the browser half (composer draft + local
 * storage); the host entry exists so the bundle has an installable patch row
 * and the CLI can mount it like any other bundle.
 *
 * It registers one disposable no-op effect: the DSH loader treats an entry
 * that activates nothing as a non-plugin, and dshq's contract gate requires an
 * activated lifecycle that unloads without residue.
 */
export function apply(ctx: { effect?: (fn: () => () => void) => unknown }): void {
  ctx.effect?.(() => () => {})
}
