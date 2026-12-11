/**
 * Reference data the rules lean on: code sets, allowlists and small
 * classification helpers. Kept apart from the rule definitions so the rules
 * file reads as a table and this file as the tables it references.
 */

// ---------------------------------------------------------------------------
// 中国行政区划与电话区号
// ---------------------------------------------------------------------------

/** GB/T 2260 现用省级行政区划代码前两位。 */
export const CN_PROVINCE_CODES: ReadonlySet<string> = new Set([
  '11', '12', '13', '14', '15',
  '21', '22', '23',
  '31', '32', '33', '34', '35', '36', '37',
  '41', '42', '43', '44', '45', '46',
  '50', '51', '52', '53', '54',
  '61', '62', '63', '64', '65',
  '71',
  '81', '82',
  '91',
])

/**
 * Mainland area codes (3- and 4-digit) a landline number can start with.
 * A code outside this set is far more likely an order number than a phone.
 */
export const CN_AREA_CODES: ReadonlySet<string> = new Set([
  '010', '020', '021', '022', '023', '024', '025', '027', '028', '029',
  '0311', '0312', '0313', '0314', '0315', '0316', '0317', '0318', '0319',
  '0335', '0349', '0351', '0352', '0353', '0354', '0355', '0356', '0357', '0358', '0359',
  '0370', '0371', '0372', '0373', '0374', '0375', '0376', '0377', '0379',
  '0391', '0392', '0393', '0394', '0395', '0396', '0398',
  '0410', '0411', '0412', '0413', '0414', '0415', '0416', '0417', '0418', '0419',
  '0421', '0427', '0429', '0431', '0432', '0433', '0434', '0435', '0436', '0437', '0438', '0439',
  '0451', '0452', '0453', '0454', '0455', '0456', '0457', '0458', '0459',
  '0464', '0467', '0468', '0469', '0470', '0471', '0472', '0473', '0474', '0475', '0476', '0477', '0478', '0479',
  '0482', '0483', '0510', '0511', '0512', '0513', '0514', '0515', '0516', '0517', '0518', '0519',
  '0523', '0527', '0530', '0531', '0532', '0533', '0534', '0535', '0536', '0537', '0538', '0539',
  '0543', '0546', '0550', '0551', '0552', '0553', '0554', '0555', '0556', '0557', '0558', '0559',
  '0561', '0562', '0563', '0564', '0565', '0566',
  '0570', '0571', '0572', '0573', '0574', '0575', '0576', '0577', '0578', '0579',
  '0580', '0591', '0592', '0593', '0594', '0595', '0596', '0597', '0598', '0599',
  '0701', '0710', '0711', '0712', '0713', '0714', '0715', '0716', '0717', '0718', '0719',
  '0722', '0724', '0728', '0730', '0731', '0732', '0733', '0734', '0735', '0736', '0737', '0738', '0739',
  '0743', '0744', '0745', '0746', '0750', '0751', '0752', '0753', '0754', '0755', '0756', '0757', '0758', '0759',
  '0760', '0762', '0763', '0766', '0768', '0769', '0770', '0771', '0772', '0773', '0774', '0775', '0776', '0777', '0778', '0779',
  '0790', '0791', '0792', '0793', '0794', '0795', '0796', '0797', '0798', '0799',
  '0810', '0812', '0813', '0814', '0816', '0817', '0818', '0825', '0826', '0827',
  '0830', '0831', '0832', '0833', '0834', '0835', '0836', '0837', '0838', '0839',
  '0851', '0852', '0853', '0854', '0855', '0856', '0857', '0858', '0859',
  '0870', '0871', '0872', '0873', '0874', '0875', '0876', '0877', '0878', '0879',
  '0881', '0883', '0886', '0887', '0888',
  '0890', '0891', '0892', '0893', '0894', '0895', '0896', '0897', '0898', '0899',
  '0901', '0902', '0903', '0906', '0908', '0909', '0910', '0911', '0912', '0913', '0914', '0915', '0916', '0917',
  '0919', '0930', '0931', '0932', '0933', '0934', '0935', '0936', '0937', '0938', '0939',
  '0941', '0943', '0951', '0952', '0953', '0954', '0955', '0970', '0971', '0972', '0973', '0974', '0975', '0976', '0977',
  '0979', '0981', '0982', '0983',
])

// ---------------------------------------------------------------------------
// 网络地址分类
// ---------------------------------------------------------------------------

/** RFC1918 / link-local / CGNAT addresses are context, not secrets. */
export function isPrivateIPv4(value: string): boolean {
  const [a, b] = value.split('.').map(Number) as [number, number]
  if (a === 10) return true
  if (a === 172 && b >= 16 && b <= 31) return true
  if (a === 192 && b === 168) return true
  if (a === 100 && b >= 64 && b <= 127) return true
  return false
}

/**
 * Documentation and example domains (RFC 2606, RFC 6761, and the `.tld`
 * placeholders format guides use). Mail sent here never leaves the machine,
 * so flagging it only teaches users to distrust the bar.
 */
const PLACEHOLDER_DOMAINS = new Set([
  'example.com', 'example.org', 'example.net', 'example.cn',
  'test.com', 'test.cn', 'invalid', 'localhost', 'local',
])

/** Whether an email domain is a documentation placeholder. */
export function isPlaceholderEmailDomain(domain: string): boolean {
  return PLACEHOLDER_DOMAINS.has(domain.toLowerCase())
}

/** Local parts that only appear in templates, examples and tooling. */
const PLACEHOLDER_LOCALS = new Set([
  'noreply', 'no-reply', 'user', 'your', 'test', 'foo', 'a', 'me',
])

/** Whether an email local part is a template placeholder. */
export function isPlaceholderEmailLocal(local: string): boolean {
  return PLACEHOLDER_LOCALS.has(local.toLowerCase())
}

/** Git hosting domains: `git@github.com` is an SSH address, not a mailbox. */
const SCM_DOMAINS = new Set(['github.com', 'gitlab.com', 'bitbucket.org', 'gitee.com'])

/** Whether this looks like an SSH/SCM address rather than a mailbox. */
export function isScmAddress(local: string, domain: string): boolean {
  if (!SCM_DOMAINS.has(domain.toLowerCase())) return false
  return /^(?:git|ssh|hg|svn|root|deploy|bot)$/i.test(local)
}

// ---------------------------------------------------------------------------
// 密钥上下文
// ---------------------------------------------------------------------------

/**
 * Values that look like a secret but are placeholders: template variables,
 * angle-bracket hints, redaction stars, pure numbers, and the word "your"
 * or "example" used as a prefix/suffix.
 */
export function isPlaceholderSecret(value: string): boolean {
  if (value.length === 0) return false
  if (/\$\{|^<|\*{3,}|^x{4,}$/i.test(value)) return true
  if (/^\d+$/.test(value)) return true
  if (/^(?:null|none|undefined|true|false)$/i.test(value)) return true
  return /(?:^|[-_])your(?:[-_]|$)|(?:^|[-_])placeholder(?:[-_]|$)|(?:^|[-_])example(?:[-_]|$)/i.test(value)
}

/** Shannon entropy in bits per character. */
export function shannonEntropy(value: string): number {
  if (value.length === 0) return 0
  const counts = new Map<string, number>()
  for (const ch of value) counts.set(ch, (counts.get(ch) ?? 0) + 1)
  let bits = 0
  for (const count of counts.values()) {
    const p = count / value.length
    bits -= p * Math.log2(p)
  }
  return bits
}

/**
 * A credential body has to look like one: gitleaks gates its key patterns on
 * entropy for exactly this reason. `sk-aaaaaaaa…` and `ghp_0000…` match the
 * shape but carry no information, so they are padding in a test fixture or a
 * redacted log line, not a secret. 2.5 bits/char is well below a real random
 * key (~4–5) and well above a repeated or sequential run (~0–1).
 */
export function looksLikeCredentialBody(value: string): boolean {
  const body = value.replace(/^(?:sk|pk|rk|gh[pousr]|github_pat|xox[abprs]|AIza|AKIA|LTAI|AKID|npm|dop_v1|glpat)[-_]?/i, '')
  if (body.length < 8) return true
  // One repeated character (`aaaa…`) or a short cycle (`abcabc…`).
  if (/^(.)\1+$/.test(body)) return false
  if (/^(.{1,4})\1+$/.test(body)) return false
  // A monotonically stepping sequence (`0123456…`, `abcdef…`) has entropy but
  // no information; a real key is not an arithmetic progression.
  if (isSteppingSequence(body)) return false
  return shannonEntropy(body) >= 2.5
}

/**
 * Whether the body is a simple progression: one that steps by a constant
 * delta, or one that cycles through a short run (`0123456789012…`). A real
 * key is not a counter and not a repeated cycle.
 */
function isSteppingSequence(body: string): boolean {
  if (body.length < 6) return false
  // Constant delta (including wrap-around at the digit boundary).
  const deltas = new Set<number>()
  for (let i = 1; i < body.length; i += 1) {
    deltas.add(((body.charCodeAt(i) - body.charCodeAt(i - 1)) % 256 + 256) % 256)
  }
  if (deltas.size <= 2) return true
  // Short cycle: the first half repeated.
  for (let period = 1; period <= Math.min(8, body.length / 2); period += 1) {
    if (body.slice(0, period).repeat(Math.ceil(body.length / period)).slice(0, body.length) === body) return true
  }
  return false
}

/** Hex digests are hashes, never credentials. */
export function isHexDigest(value: string): boolean {
  return /^[0-9a-f]{32}$|^[0-9a-f]{40}$|^[0-9a-f]{56}$|^[0-9a-f]{64}$/i.test(value)
}
