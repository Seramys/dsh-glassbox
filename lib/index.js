import { homedir, tmpdir } from "node:os";
import path, { dirname, join } from "node:path";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { mkdir, rm, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { spawn } from "node:child_process";
// src/client/detector/rules/dictionary.ts
/**
* User-declared terms as rules. Each entry becomes one case-insensitive rule
* with a word-boundary-ish edge: a term that sits inside a longer alphanumeric
* token (an id, a domain name) is almost never what the user meant.
*
* Escaping discipline: the entry is a **literal** — every regex metacharacter
* in it is escaped, so `C++` matches `C++` and not "C followed by anything".
*/
function escapeLiteral(value) {
	return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
/**
* Rules built from the dictionary. One per entry; the id embeds a sanitized
* fragment of the term so the UI can tell two entries apart without showing
* the raw value (which would defeat the masking discipline if a log printed it).
*/
function dictionaryRules(entries) {
	return entries.map((entry) => {
		const rule = {
			id: `dictionary.${entry.category}.${hashTerm(entry.value)}`,
			label: entry.note !== void 0 ? `自定义：${entry.note}` : "自定义词条",
			category: entry.category,
			confidence: "high",
			defaultChecked: true,
			reason: "dictionary",
			fromDictionary: true,
			pattern: new RegExp(`(?<![0-9A-Za-z])(?:${escapeLiteral(entry.value)})(?![0-9A-Za-z])`, "gi")
		};
		if (entry.note !== void 0) rule.dictionaryNote = entry.note;
		return rule;
	});
}
/** djb2 over the term; short, deterministic, non-reversible (it is the value's hash, not the value). */
function hashTerm(value) {
	let hash = 5381;
	for (let i = 0; i < value.length; i += 1) hash = (hash << 5) + hash + value.charCodeAt(i) | 0;
	return (hash >>> 0).toString(36);
}
// src/client/detector/rules.gitleaks.ts
const GITLEAKS_RULES = [
	{
		id: "gl.1password-secret-key",
		pattern: "\\bA3-[A-Z0-9]{6}-(?:(?:[A-Z0-9]{11})|(?:[A-Z0-9]{6}-[A-Z0-9]{5}))-[A-Z0-9]{5}-[A-Z0-9]{5}-[A-Z0-9]{5}\\b",
		flags: "",
		entropy: 3.8,
		keywords: ["a3-"],
		allow: []
	},
	{
		id: "gl.1password-service-account-token",
		pattern: "ops_eyJ[a-zA-Z0-9+/]{250,}={0,3}",
		flags: "",
		entropy: 4,
		keywords: ["ops_"],
		allow: []
	},
	{
		id: "gl.adafruit-api-key",
		pattern: "[\\w.-]{0,50}?(?:adafruit)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9_-]{32})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		keywords: ["adafruit"],
		allow: []
	},
	{
		id: "gl.adobe-client-id",
		pattern: "[\\w.-]{0,50}?(?:adobe)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-f0-9]{32})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		entropy: 2,
		keywords: ["adobe"],
		allow: []
	},
	{
		id: "gl.adobe-client-secret",
		pattern: "\\b(p8e-[a-z0-9]{32})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		entropy: 2,
		keywords: ["p8e-"],
		allow: []
	},
	{
		id: "gl.age-secret-key",
		pattern: "AGE-SECRET-KEY-1[QPZRY9X8GF2TVDW0S3JN54KHCE6MUA7L]{58}",
		flags: "",
		keywords: ["age-secret-key-1"],
		allow: []
	},
	{
		id: "gl.airtable-api-key",
		pattern: "[\\w.-]{0,50}?(?:airtable)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9]{17})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		keywords: ["airtable"],
		allow: []
	},
	{
		id: "gl.airtable-personnal-access-token",
		pattern: "\\b(pat[[:alnum:]]{14}\\.[a-f0-9]{64})\\b",
		flags: "",
		keywords: ["airtable"],
		allow: []
	},
	{
		id: "gl.algolia-api-key",
		pattern: "[\\w.-]{0,50}?(?:algolia)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9]{32})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		keywords: ["algolia"],
		allow: []
	},
	{
		id: "gl.alibaba-access-key-id",
		pattern: "\\b(LTAI[a-z0-9]{20})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		entropy: 2,
		keywords: ["ltai"],
		allow: []
	},
	{
		id: "gl.alibaba-secret-key",
		pattern: "[\\w.-]{0,50}?(?:alibaba)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9]{30})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		entropy: 2,
		keywords: ["alibaba"],
		allow: []
	},
	{
		id: "gl.anthropic-admin-api-key",
		pattern: "\\b(sk-ant-admin01-[a-zA-Z0-9_\\-]{93}AA)(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "",
		keywords: ["sk-ant-admin01"],
		allow: []
	},
	{
		id: "gl.anthropic-api-key",
		pattern: "\\b(sk-ant-api03-[a-zA-Z0-9_\\-]{93}AA)(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "",
		keywords: ["sk-ant-api03"],
		allow: []
	},
	{
		id: "gl.artifactory-api-key",
		pattern: "\\bAKCp[A-Za-z0-9]{69}\\b",
		flags: "",
		entropy: 4.5,
		keywords: ["akcp"],
		allow: []
	},
	{
		id: "gl.artifactory-reference-token",
		pattern: "\\bcmVmd[A-Za-z0-9]{59}\\b",
		flags: "",
		entropy: 4.5,
		keywords: ["cmvmd"],
		allow: []
	},
	{
		id: "gl.asana-client-id",
		pattern: "[\\w.-]{0,50}?(?:asana)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([0-9]{16})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		keywords: ["asana"],
		allow: []
	},
	{
		id: "gl.asana-client-secret",
		pattern: "[\\w.-]{0,50}?(?:asana)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9]{32})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		keywords: ["asana"],
		allow: []
	},
	{
		id: "gl.atlassian-api-token",
		pattern: "[\\w.-]{0,50}?(?:(?:ATLASSIAN|[Aa]tlassian)|(?:CONFLUENCE|[Cc]onfluence)|(?:JIRA|[Jj]ira))(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9]{20}[a-f0-9]{4})(?:[\\x60'\"\\s;]|\\\\[nr]|$)|\\b(ATATT3[A-Za-z0-9_\\-=]{186})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		entropy: 3.5,
		keywords: [
			"atlassian",
			"confluence",
			"jira",
			"atatt3"
		],
		allow: []
	},
	{
		id: "gl.authress-service-client-access-key",
		pattern: "\\b((?:sc|ext|scauth|authress)_[a-z0-9]{5,30}\\.[a-z0-9]{4,6}\\.(?:acc)[_-][a-z0-9-]{10,32}\\.[a-z0-9+/_=-]{30,120})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		entropy: 2,
		keywords: [
			"sc_",
			"ext_",
			"scauth_",
			"authress_"
		],
		allow: []
	},
	{
		id: "gl.aws-access-token",
		pattern: "\\b((?:A3T[A-Z0-9]|AKIA|ASIA|ABIA|ACCA)[A-Z2-7]{16})\\b",
		flags: "",
		entropy: 3,
		keywords: [
			"a3t",
			"akia",
			"asia",
			"abia",
			"acca"
		],
		allow: [".+EXAMPLE$"]
	},
	{
		id: "gl.aws-amazon-bedrock-api-key-long-lived",
		pattern: "\\b(ABSK[A-Za-z0-9+/]{109,269}={0,2})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "",
		entropy: 3,
		keywords: ["absk"],
		allow: []
	},
	{
		id: "gl.aws-amazon-bedrock-api-key-short-lived",
		pattern: "bedrock-api-key-YmVkcm9jay5hbWF6b25hd3MuY29t",
		flags: "",
		entropy: 3,
		keywords: ["bedrock-api-key-"],
		allow: []
	},
	{
		id: "gl.azure-ad-client-secret",
		pattern: "(?:^|[\\\\'\"\\x60\\s>=:(,)])([a-zA-Z0-9_~.]{3}\\dQ~[a-zA-Z0-9_~.-]{31,34})(?:$|[\\\\'\"\\x60\\s<),])",
		flags: "",
		entropy: 3,
		keywords: ["q~"],
		allow: []
	},
	{
		id: "gl.beamer-api-token",
		pattern: "[\\w.-]{0,50}?(?:beamer)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}(b_[a-z0-9=_\\-]{44})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		keywords: ["beamer"],
		allow: []
	},
	{
		id: "gl.bitbucket-client-id",
		pattern: "[\\w.-]{0,50}?(?:bitbucket)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9]{32})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		keywords: ["bitbucket"],
		allow: []
	},
	{
		id: "gl.bitbucket-client-secret",
		pattern: "[\\w.-]{0,50}?(?:bitbucket)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9=_\\-]{64})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		keywords: ["bitbucket"],
		allow: []
	},
	{
		id: "gl.bittrex-access-key",
		pattern: "[\\w.-]{0,50}?(?:bittrex)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9]{32})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		keywords: ["bittrex"],
		allow: []
	},
	{
		id: "gl.bittrex-secret-key",
		pattern: "[\\w.-]{0,50}?(?:bittrex)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9]{32})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		keywords: ["bittrex"],
		allow: []
	},
	{
		id: "gl.cisco-meraki-api-key",
		pattern: "[\\w.-]{0,50}?(?:[\\w.-]{0,50}?(?:(?:[Mm]eraki|MERAKI))(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3})(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([0-9a-f]{40})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		entropy: 3,
		keywords: ["meraki"],
		allow: []
	},
	{
		id: "gl.clickhouse-cloud-api-secret-key",
		pattern: "\\b(4b1d[A-Za-z0-9]{38})\\b",
		flags: "",
		entropy: 3,
		keywords: ["4b1d"],
		allow: []
	},
	{
		id: "gl.clojars-api-token",
		pattern: "CLOJARS_[a-z0-9]{60}",
		flags: "i",
		entropy: 2,
		keywords: ["clojars_"],
		allow: []
	},
	{
		id: "gl.cloudflare-api-key",
		pattern: "[\\w.-]{0,50}?(?:cloudflare)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9_-]{40})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		entropy: 2,
		keywords: ["cloudflare"],
		allow: []
	},
	{
		id: "gl.cloudflare-global-api-key",
		pattern: "[\\w.-]{0,50}?(?:cloudflare)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-f0-9]{37})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		entropy: 2,
		keywords: ["cloudflare"],
		allow: []
	},
	{
		id: "gl.cloudflare-origin-ca-key",
		pattern: "\\b(v1\\.0-[a-f0-9]{24}-[a-f0-9]{146})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "",
		entropy: 2,
		keywords: ["cloudflare", "v1.0-"],
		allow: []
	},
	{
		id: "gl.codecov-access-token",
		pattern: "[\\w.-]{0,50}?(?:codecov)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9]{32})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		keywords: ["codecov"],
		allow: []
	},
	{
		id: "gl.cohere-api-token",
		pattern: "[\\w.-]{0,50}?(?:[\\w.-]{0,50}?(?:cohere|CO_API_KEY)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3})(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-zA-Z0-9]{40})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		entropy: 4,
		keywords: ["cohere", "co_api_key"],
		allow: []
	},
	{
		id: "gl.coinbase-access-token",
		pattern: "[\\w.-]{0,50}?(?:coinbase)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9_-]{64})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		keywords: ["coinbase"],
		allow: []
	},
	{
		id: "gl.confluent-access-token",
		pattern: "[\\w.-]{0,50}?(?:confluent)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9]{16})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		keywords: ["confluent"],
		allow: []
	},
	{
		id: "gl.confluent-secret-key",
		pattern: "[\\w.-]{0,50}?(?:confluent)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9]{64})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		keywords: ["confluent"],
		allow: []
	},
	{
		id: "gl.contentful-delivery-api-token",
		pattern: "[\\w.-]{0,50}?(?:contentful)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9=_\\-]{43})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		keywords: ["contentful"],
		allow: []
	},
	{
		id: "gl.curl-auth-header",
		pattern: "\\bcurl\\b(?:.*?|.*?(?:[\\r\\n]{1,2}.*?){1,5})[ \\t\\n\\r](?:-H|--header)(?:=|[ \\t]{0,5})(?:\"(?:Authorization:[ \\t]{0,5}(?:Basic[ \\t]([a-z0-9+/]{8,}={0,3})|(?:Bearer|(?:Api-)?Token)[ \\t]([\\w=~@.+/-]{8,})|([\\w=~@.+/-]{8,}))|(?:(?:X-(?:[a-z]+-)?)?(?:Api-?)?(?:Key|Token)):[ \\t]{0,5}([\\w=~@.+/-]{8,}))\"|'(?:Authorization:[ \\t]{0,5}(?:Basic[ \\t]([a-z0-9+/]{8,}={0,3})|(?:Bearer|(?:Api-)?Token)[ \\t]([\\w=~@.+/-]{8,})|([\\w=~@.+/-]{8,}))|(?:(?:X-(?:[a-z]+-)?)?(?:Api-?)?(?:Key|Token)):[ \\t]{0,5}([\\w=~@.+/-]{8,}))')(?:\\B|\\s|$)",
		flags: "i",
		entropy: 2.75,
		keywords: ["curl"],
		allow: []
	},
	{
		id: "gl.curl-auth-user",
		pattern: "\\bcurl\\b(?:.*|.*(?:[\\r\\n]{1,2}.*){1,5})[ \\t\\n\\r](?:-u|--user)(?:=|[ \\t]{0,5})(\"(:[^\"]{3,}|[^:\"]{3,}:|[^:\"]{3,}:[^\"]{3,})\"|'([^:']{3,}:[^']{3,})'|((?:\"[^\"]{3,}\"|'[^']{3,}'|[\\w$@.-]+):(?:\"[^\"]{3,}\"|'[^']{3,}'|[\\w${}@.-]+)))(?:\\s|$)",
		flags: "",
		entropy: 2,
		keywords: ["curl"],
		allow: [
			"hash:4b439fa365473f9f",
			"hash:8c5f24b5cc02719d",
			"[^:]+:\\[[^]]+]",
			"hash:3ec53c162bf705fc"
		]
	},
	{
		id: "gl.databricks-api-token",
		pattern: "\\b(dapi[a-f0-9]{32}(?:-\\d)?)(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "",
		entropy: 3,
		keywords: ["dapi"],
		allow: []
	},
	{
		id: "gl.datadog-access-token",
		pattern: "[\\w.-]{0,50}?(?:datadog)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9]{40})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		keywords: ["datadog"],
		allow: []
	},
	{
		id: "gl.defined-networking-api-token",
		pattern: "[\\w.-]{0,50}?(?:dnkey)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}(dnkey-[a-z0-9=_\\-]{26}-[a-z0-9=_\\-]{52})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		keywords: ["dnkey"],
		allow: []
	},
	{
		id: "gl.digitalocean-access-token",
		pattern: "\\b(doo_v1_[a-f0-9]{64})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "",
		entropy: 3,
		keywords: ["doo_v1_"],
		allow: []
	},
	{
		id: "gl.digitalocean-pat",
		pattern: "\\b(dop_v1_[a-f0-9]{64})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "",
		entropy: 3,
		keywords: ["dop_v1_"],
		allow: []
	},
	{
		id: "gl.digitalocean-refresh-token",
		pattern: "\\b(dor_v1_[a-f0-9]{64})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		keywords: ["dor_v1_"],
		allow: []
	},
	{
		id: "gl.discord-api-token",
		pattern: "[\\w.-]{0,50}?(?:discord)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-f0-9]{64})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		keywords: ["discord"],
		allow: []
	},
	{
		id: "gl.discord-client-id",
		pattern: "[\\w.-]{0,50}?(?:discord)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([0-9]{18})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		entropy: 2,
		keywords: ["discord"],
		allow: []
	},
	{
		id: "gl.discord-client-secret",
		pattern: "[\\w.-]{0,50}?(?:discord)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9=_\\-]{32})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		entropy: 2,
		keywords: ["discord"],
		allow: []
	},
	{
		id: "gl.doppler-api-token",
		pattern: "dp\\.pt\\.[a-z0-9]{43}",
		flags: "i",
		entropy: 2,
		keywords: ["dp.pt."],
		allow: []
	},
	{
		id: "gl.droneci-access-token",
		pattern: "[\\w.-]{0,50}?(?:droneci)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9]{32})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		keywords: ["droneci"],
		allow: []
	},
	{
		id: "gl.dropbox-api-token",
		pattern: "[\\w.-]{0,50}?(?:dropbox)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9]{15})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		keywords: ["dropbox"],
		allow: []
	},
	{
		id: "gl.dropbox-long-lived-api-token",
		pattern: "[\\w.-]{0,50}?(?:dropbox)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9]{11}(AAAAAAAAAA)[a-z0-9\\-_=]{43})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		keywords: ["dropbox"],
		allow: []
	},
	{
		id: "gl.dropbox-short-lived-api-token",
		pattern: "[\\w.-]{0,50}?(?:dropbox)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}(sl\\.[a-z0-9\\-=_]{135})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		keywords: ["dropbox"],
		allow: []
	},
	{
		id: "gl.duffel-api-token",
		pattern: "duffel_(?:test|live)_[a-z0-9_\\-=]{43}",
		flags: "i",
		entropy: 2,
		keywords: ["duffel_"],
		allow: []
	},
	{
		id: "gl.dynatrace-api-token",
		pattern: "dt0c01\\.[a-z0-9]{24}\\.[a-z0-9]{64}",
		flags: "i",
		entropy: 4,
		keywords: ["dt0c01."],
		allow: []
	},
	{
		id: "gl.easypost-api-token",
		pattern: "\\bEZAK[a-z0-9]{54}\\b",
		flags: "i",
		entropy: 2,
		keywords: ["ezak"],
		allow: []
	},
	{
		id: "gl.easypost-test-api-token",
		pattern: "\\bEZTK[a-z0-9]{54}\\b",
		flags: "i",
		entropy: 2,
		keywords: ["eztk"],
		allow: []
	},
	{
		id: "gl.etsy-access-token",
		pattern: "[\\w.-]{0,50}?(?:(?:ETSY|[Ee]tsy))(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9]{24})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		entropy: 3,
		keywords: ["etsy"],
		allow: []
	},
	{
		id: "gl.facebook-access-token",
		pattern: "\\b(\\d{15,16}(\\||%)[0-9a-z\\-_]{27,40})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		entropy: 3,
		keywords: ["facebook"],
		allow: []
	},
	{
		id: "gl.facebook-page-access-token",
		pattern: "\\b(EAA[MC][a-z0-9]{100,})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		entropy: 4,
		keywords: ["eaam", "eaac"],
		allow: []
	},
	{
		id: "gl.facebook-secret",
		pattern: "[\\w.-]{0,50}?(?:facebook)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-f0-9]{32})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		entropy: 3,
		keywords: ["facebook"],
		allow: []
	},
	{
		id: "gl.fastly-api-token",
		pattern: "[\\w.-]{0,50}?(?:fastly)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9=_\\-]{32})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		keywords: ["fastly"],
		allow: []
	},
	{
		id: "gl.finicity-api-token",
		pattern: "[\\w.-]{0,50}?(?:finicity)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-f0-9]{32})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		keywords: ["finicity"],
		allow: []
	},
	{
		id: "gl.finicity-client-secret",
		pattern: "[\\w.-]{0,50}?(?:finicity)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9]{20})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		keywords: ["finicity"],
		allow: []
	},
	{
		id: "gl.finnhub-access-token",
		pattern: "[\\w.-]{0,50}?(?:finnhub)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9]{20})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		keywords: ["finnhub"],
		allow: []
	},
	{
		id: "gl.flickr-access-token",
		pattern: "[\\w.-]{0,50}?(?:flickr)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9]{32})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		keywords: ["flickr"],
		allow: []
	},
	{
		id: "gl.flutterwave-encryption-key",
		pattern: "FLWSECK_TEST-[a-h0-9]{12}",
		flags: "i",
		entropy: 2,
		keywords: ["flwseck_test"],
		allow: []
	},
	{
		id: "gl.flutterwave-public-key",
		pattern: "FLWPUBK_TEST-[a-h0-9]{32}-X",
		flags: "i",
		entropy: 2,
		keywords: ["flwpubk_test"],
		allow: []
	},
	{
		id: "gl.flutterwave-secret-key",
		pattern: "FLWSECK_TEST-[a-h0-9]{32}-X",
		flags: "i",
		entropy: 2,
		keywords: ["flwseck_test"],
		allow: []
	},
	{
		id: "gl.flyio-access-token",
		pattern: "\\b((?:fo1_[\\w-]{43}|fm1[ar]_[a-zA-Z0-9+\\/]{100,}={0,3}|fm2_[a-zA-Z0-9+\\/]{100,}={0,3}))(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "",
		entropy: 4,
		keywords: [
			"fo1_",
			"fm1",
			"fm2_"
		],
		allow: []
	},
	{
		id: "gl.frameio-api-token",
		pattern: "fio-u-[a-z0-9\\-_=]{64}",
		flags: "i",
		keywords: ["fio-u-"],
		allow: []
	},
	{
		id: "gl.freshbooks-access-token",
		pattern: "[\\w.-]{0,50}?(?:freshbooks)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9]{64})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		keywords: ["freshbooks"],
		allow: []
	},
	{
		id: "gl.gcp-api-key",
		pattern: "\\b(AIza[\\w-]{35})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "",
		entropy: 4,
		keywords: ["aiza"],
		allow: [
			"hash:739ddd87d20ff850",
			"hash:f09512740efbcadd",
			"hash:0af7ca9d52c5906a",
			"hash:4e1351cbe54c5cf0",
			"hash:b8782c2e56a1596f",
			"hash:965bd60aae0c9c9f",
			"hash:1845a427a9706a7c",
			"hash:00d9b068ab995481",
			"hash:af8fab00fc361e05",
			"hash:722ef8d0f173f3a1",
			"hash:c8a510e91928fb92",
			"hash:1751c16caa2d7ad1",
			"hash:f50c0e72ff2eb25b",
			"hash:6a41f911b36487e2",
			"hash:8ee1d8478d9d4ab4",
			"hash:b188721196ab7e8e"
		]
	},
	{
		id: "gl.generic-api-key",
		pattern: "[\\w.-]{0,50}?(?:access|auth|(?:[Aa]pi|API)|credential|creds|key|passw(?:or)?d|secret|token)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([\\w.=-]{10,150}|[a-z0-9][a-z0-9+/]{11,}={0,3})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		entropy: 3.5,
		keywords: [
			"access",
			"api",
			"auth",
			"key",
			"credential",
			"creds",
			"passwd",
			"password",
			"secret",
			"token"
		],
		allow: [
			"^[a-zA-Z_.-]+$",
			"hash:a817ed442510945e",
			"hash:4f5a363e8ef68a98",
			"hash:1d4655dd85a67969",
			"hash:b7a71774840bb9a3",
			"hash:56691f398835a8d2",
			"hash:448c63e79f2c10b3"
		]
	},
	{
		id: "gl.github-app-token",
		pattern: "(?:ghu|ghs)_[0-9a-zA-Z]{36}",
		flags: "",
		entropy: 3,
		keywords: ["ghu_", "ghs_"],
		allow: []
	},
	{
		id: "gl.github-fine-grained-pat",
		pattern: "github_pat_\\w{82}",
		flags: "",
		entropy: 3,
		keywords: ["github_pat_"],
		allow: []
	},
	{
		id: "gl.github-oauth",
		pattern: "gho_[0-9a-zA-Z]{36}",
		flags: "",
		entropy: 3,
		keywords: ["gho_"],
		allow: []
	},
	{
		id: "gl.github-pat",
		pattern: "ghp_[0-9a-zA-Z]{36}",
		flags: "",
		entropy: 3,
		keywords: ["ghp_"],
		allow: []
	},
	{
		id: "gl.github-refresh-token",
		pattern: "ghr_[0-9a-zA-Z]{36}",
		flags: "",
		entropy: 3,
		keywords: ["ghr_"],
		allow: []
	},
	{
		id: "gl.gitlab-cicd-job-token",
		pattern: "glcbt-[0-9a-zA-Z]{1,5}_[0-9a-zA-Z_-]{20}",
		flags: "",
		entropy: 3,
		keywords: ["glcbt-"],
		allow: []
	},
	{
		id: "gl.gitlab-deploy-token",
		pattern: "gldt-[0-9a-zA-Z_\\-]{20}",
		flags: "",
		entropy: 3,
		keywords: ["gldt-"],
		allow: []
	},
	{
		id: "gl.gitlab-feature-flag-client-token",
		pattern: "glffct-[0-9a-zA-Z_\\-]{20}",
		flags: "",
		entropy: 3,
		keywords: ["glffct-"],
		allow: []
	},
	{
		id: "gl.gitlab-feed-token",
		pattern: "glft-[0-9a-zA-Z_\\-]{20}",
		flags: "",
		entropy: 3,
		keywords: ["glft-"],
		allow: []
	},
	{
		id: "gl.gitlab-incoming-mail-token",
		pattern: "glimt-[0-9a-zA-Z_\\-]{25}",
		flags: "",
		entropy: 3,
		keywords: ["glimt-"],
		allow: []
	},
	{
		id: "gl.gitlab-kubernetes-agent-token",
		pattern: "glagent-[0-9a-zA-Z_\\-]{50}",
		flags: "",
		entropy: 3,
		keywords: ["glagent-"],
		allow: []
	},
	{
		id: "gl.gitlab-oauth-app-secret",
		pattern: "gloas-[0-9a-zA-Z_\\-]{64}",
		flags: "",
		entropy: 3,
		keywords: ["gloas-"],
		allow: []
	},
	{
		id: "gl.gitlab-pat",
		pattern: "glpat-[\\w-]{20}",
		flags: "",
		entropy: 3,
		keywords: ["glpat-"],
		allow: []
	},
	{
		id: "gl.gitlab-pat-routable",
		pattern: "\\bglpat-[0-9a-zA-Z_-]{27,300}\\.[0-9a-z]{2}[0-9a-z]{7}\\b",
		flags: "",
		entropy: 4,
		keywords: ["glpat-"],
		allow: []
	},
	{
		id: "gl.gitlab-ptt",
		pattern: "glptt-[0-9a-f]{40}",
		flags: "",
		entropy: 3,
		keywords: ["glptt-"],
		allow: []
	},
	{
		id: "gl.gitlab-rrt",
		pattern: "GR1348941[\\w-]{20}",
		flags: "",
		entropy: 3,
		keywords: ["gr1348941"],
		allow: []
	},
	{
		id: "gl.gitlab-runner-authentication-token",
		pattern: "glrt-[0-9a-zA-Z_\\-]{20}",
		flags: "",
		entropy: 3,
		keywords: ["glrt-"],
		allow: []
	},
	{
		id: "gl.gitlab-runner-authentication-token-routable",
		pattern: "\\bglrt-t\\d_[0-9a-zA-Z_\\-]{27,300}\\.[0-9a-z]{2}[0-9a-z]{7}\\b",
		flags: "",
		entropy: 4,
		keywords: ["glrt-"],
		allow: []
	},
	{
		id: "gl.gitlab-scim-token",
		pattern: "glsoat-[0-9a-zA-Z_\\-]{20}",
		flags: "",
		entropy: 3,
		keywords: ["glsoat-"],
		allow: []
	},
	{
		id: "gl.gitlab-session-cookie",
		pattern: "_gitlab_session=[0-9a-z]{32}",
		flags: "",
		entropy: 3,
		keywords: ["_gitlab_session="],
		allow: []
	},
	{
		id: "gl.gitter-access-token",
		pattern: "[\\w.-]{0,50}?(?:gitter)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9_-]{40})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		keywords: ["gitter"],
		allow: []
	},
	{
		id: "gl.gocardless-api-token",
		pattern: "[\\w.-]{0,50}?(?:gocardless)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}(live_[a-z0-9\\-_=]{40})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		keywords: ["live_", "gocardless"],
		allow: []
	},
	{
		id: "gl.grafana-api-key",
		pattern: "\\b(eyJrIjoi[A-Za-z0-9]{70,400}={0,3})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		entropy: 3,
		keywords: ["eyjrijoi"],
		allow: []
	},
	{
		id: "gl.grafana-cloud-api-token",
		pattern: "\\b(glc_[A-Za-z0-9+/]{32,400}={0,3})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		entropy: 3,
		keywords: ["glc_"],
		allow: []
	},
	{
		id: "gl.grafana-service-account-token",
		pattern: "\\b(glsa_[A-Za-z0-9]{32}_[A-Fa-f0-9]{8})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		entropy: 3,
		keywords: ["glsa_"],
		allow: []
	},
	{
		id: "gl.harness-api-key",
		pattern: "(?:pat|sat)\\.[a-zA-Z0-9_-]{22}\\.[a-zA-Z0-9]{24}\\.[a-zA-Z0-9]{20}",
		flags: "",
		keywords: ["pat.", "sat."],
		allow: []
	},
	{
		id: "gl.hashicorp-tf-api-token",
		pattern: "[a-z0-9]{14}\\.(?:atlasv1)\\.[a-z0-9\\-_=]{60,70}",
		flags: "i",
		entropy: 3.5,
		keywords: ["atlasv1"],
		allow: []
	},
	{
		id: "gl.heroku-api-key",
		pattern: "[\\w.-]{0,50}?(?:heroku)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		keywords: ["heroku"],
		allow: []
	},
	{
		id: "gl.heroku-api-key-v2",
		pattern: "\\b((HRKU-AA[0-9a-zA-Z_-]{58}))(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "",
		entropy: 4,
		keywords: ["hrku-aa"],
		allow: []
	},
	{
		id: "gl.hubspot-api-key",
		pattern: "[\\w.-]{0,50}?(?:hubspot)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([0-9A-F]{8}-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{12})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		keywords: ["hubspot"],
		allow: []
	},
	{
		id: "gl.huggingface-access-token",
		pattern: "\\b(hf_(?:[a-z]{34}))(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		entropy: 2,
		keywords: ["hf_"],
		allow: []
	},
	{
		id: "gl.huggingface-organization-api-token",
		pattern: "\\b(api_org_(?:[a-z]{34}))(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		entropy: 2,
		keywords: ["api_org_"],
		allow: []
	},
	{
		id: "gl.infracost-api-token",
		pattern: "\\b(ico-[a-zA-Z0-9]{32})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "",
		entropy: 3,
		keywords: ["ico-"],
		allow: []
	},
	{
		id: "gl.intercom-api-key",
		pattern: "[\\w.-]{0,50}?(?:intercom)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9=_\\-]{60})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		keywords: ["intercom"],
		allow: []
	},
	{
		id: "gl.intra42-client-secret",
		pattern: "\\b(s-s4t2(?:ud|af)-[abcdef0123456789]{64})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		entropy: 3,
		keywords: [
			"intra",
			"s-s4t2ud-",
			"s-s4t2af-"
		],
		allow: []
	},
	{
		id: "gl.jfrog-api-key",
		pattern: "[\\w.-]{0,50}?(?:jfrog|artifactory|bintray|xray)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9]{73})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		keywords: [
			"jfrog",
			"artifactory",
			"bintray",
			"xray"
		],
		allow: []
	},
	{
		id: "gl.jfrog-identity-token",
		pattern: "[\\w.-]{0,50}?(?:jfrog|artifactory|bintray|xray)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9]{64})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		keywords: [
			"jfrog",
			"artifactory",
			"bintray",
			"xray"
		],
		allow: []
	},
	{
		id: "gl.jwt",
		pattern: "\\b(ey[a-zA-Z0-9]{17,}\\.ey[a-zA-Z0-9\\/\\\\_-]{17,}\\.(?:[a-zA-Z0-9\\/\\\\_-]{10,}={0,2})?)(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "",
		entropy: 3,
		keywords: ["ey"],
		allow: []
	},
	{
		id: "gl.jwt-base64",
		pattern: "\\bZXlK(?:(?<alg>aGJHY2lPaU)|(?<apu>aGNIVWlPaU)|(?<apv>aGNIWWlPaU)|(?<aud>aGRXUWlPaU)|(?<b64>aU5qUWlP)|(?<crit>amNtbDBJanBi)|(?<cty>amRIa2lPaU)|(?<epk>bGNHc2lPbn)|(?<enc>bGJtTWlPaU)|(?<jku>cWEzVWlPaU)|(?<jwk>cWQyc2lPb)|(?<iss>cGMzTWlPaU)|(?<iv>cGRpSTZJ)|(?<kid>cmFXUWlP)|(?<key_ops>clpYbGZiM0J6SWpwY)|(?<kty>cmRIa2lPaUp)|(?<nonce>dWIyNWpaU0k2)|(?<p2c>d01tTWlP)|(?<p2s>d01uTWlPaU)|(?<ppt>d2NIUWlPaU)|(?<sub>emRXSWlPaU)|(?<svt>emRuUWlP)|(?<tag>MFlXY2lPaU)|(?<typ>MGVYQWlPaUp)|(?<url>MWNtd2l)|(?<use>MWMyVWlPaUp)|(?<ver>MlpYSWlPaU)|(?<version>MlpYSnphVzl1SWpv)|(?<x>NElqb2)|(?<x5c>NE5XTWlP)|(?<x5t>NE5YUWlPaU)|(?<x5ts256>NE5YUWpVekkxTmlJNkl)|(?<x5u>NE5YVWlPaU)|(?<zip>NmFYQWlPaU))[a-zA-Z0-9\\/\\\\_+\\-\\r\\n]{40,}={0,2}",
		flags: "",
		entropy: 2,
		keywords: ["zxlk"],
		allow: []
	},
	{
		id: "gl.kraken-access-token",
		pattern: "[\\w.-]{0,50}?(?:kraken)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9\\/=_\\+\\-]{80,90})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		keywords: ["kraken"],
		allow: []
	},
	{
		id: "gl.kucoin-access-token",
		pattern: "[\\w.-]{0,50}?(?:kucoin)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-f0-9]{24})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		keywords: ["kucoin"],
		allow: []
	},
	{
		id: "gl.kucoin-secret-key",
		pattern: "[\\w.-]{0,50}?(?:kucoin)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		keywords: ["kucoin"],
		allow: []
	},
	{
		id: "gl.launchdarkly-access-token",
		pattern: "[\\w.-]{0,50}?(?:launchdarkly)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9=_\\-]{40})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		keywords: ["launchdarkly"],
		allow: []
	},
	{
		id: "gl.linear-api-key",
		pattern: "lin_api_[a-z0-9]{40}",
		flags: "i",
		entropy: 2,
		keywords: ["lin_api_"],
		allow: []
	},
	{
		id: "gl.linear-client-secret",
		pattern: "[\\w.-]{0,50}?(?:linear)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-f0-9]{32})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		entropy: 2,
		keywords: ["linear"],
		allow: []
	},
	{
		id: "gl.linkedin-client-id",
		pattern: "[\\w.-]{0,50}?(?:linked[_-]?in)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9]{14})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		entropy: 2,
		keywords: [
			"linkedin",
			"linked_in",
			"linked-in"
		],
		allow: []
	},
	{
		id: "gl.linkedin-client-secret",
		pattern: "[\\w.-]{0,50}?(?:linked[_-]?in)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9]{16})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		entropy: 2,
		keywords: [
			"linkedin",
			"linked_in",
			"linked-in"
		],
		allow: []
	},
	{
		id: "gl.lob-api-key",
		pattern: "[\\w.-]{0,50}?(?:lob)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}((live|test)_[a-f0-9]{35})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		keywords: ["test_", "live_"],
		allow: []
	},
	{
		id: "gl.lob-pub-api-key",
		pattern: "[\\w.-]{0,50}?(?:lob)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}((test|live)_pub_[a-f0-9]{31})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		keywords: [
			"test_pub",
			"live_pub",
			"_pub"
		],
		allow: []
	},
	{
		id: "gl.looker-client-id",
		pattern: "[\\w.-]{0,50}?(?:looker)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9]{20})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		keywords: ["looker"],
		allow: []
	},
	{
		id: "gl.looker-client-secret",
		pattern: "[\\w.-]{0,50}?(?:looker)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9]{24})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		keywords: ["looker"],
		allow: []
	},
	{
		id: "gl.mailchimp-api-key",
		pattern: "[\\w.-]{0,50}?(?:MailchimpSDK.initialize|mailchimp)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-f0-9]{32}-us\\d\\d)(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		keywords: ["mailchimp"],
		allow: []
	},
	{
		id: "gl.mailgun-private-api-token",
		pattern: "[\\w.-]{0,50}?(?:mailgun)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}(key-[a-f0-9]{32})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		keywords: ["mailgun"],
		allow: []
	},
	{
		id: "gl.mailgun-pub-key",
		pattern: "[\\w.-]{0,50}?(?:mailgun)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}(pubkey-[a-f0-9]{32})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		keywords: ["mailgun"],
		allow: []
	},
	{
		id: "gl.mailgun-signing-key",
		pattern: "[\\w.-]{0,50}?(?:mailgun)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-h0-9]{32}-[a-h0-9]{8}-[a-h0-9]{8})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		keywords: ["mailgun"],
		allow: []
	},
	{
		id: "gl.mapbox-api-token",
		pattern: "[\\w.-]{0,50}?(?:mapbox)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}(pk\\.[a-z0-9]{60}\\.[a-z0-9]{22})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		keywords: ["mapbox"],
		allow: []
	},
	{
		id: "gl.mattermost-access-token",
		pattern: "[\\w.-]{0,50}?(?:mattermost)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9]{26})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		keywords: ["mattermost"],
		allow: []
	},
	{
		id: "gl.maxmind-license-key",
		pattern: "\\b([A-Za-z0-9]{6}_[A-Za-z0-9]{29}_mmk)(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "",
		entropy: 4,
		keywords: ["_mmk"],
		allow: []
	},
	{
		id: "gl.messagebird-api-token",
		pattern: "[\\w.-]{0,50}?(?:message[_-]?bird)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9]{25})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		keywords: [
			"messagebird",
			"message-bird",
			"message_bird"
		],
		allow: []
	},
	{
		id: "gl.messagebird-client-id",
		pattern: "[\\w.-]{0,50}?(?:message[_-]?bird)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		keywords: [
			"messagebird",
			"message-bird",
			"message_bird"
		],
		allow: []
	},
	{
		id: "gl.microsoft-teams-webhook",
		pattern: "https://[a-z0-9]+\\.webhook\\.office\\.com/webhookb2/[a-z0-9]{8}-([a-z0-9]{4}-){3}[a-z0-9]{12}@[a-z0-9]{8}-([a-z0-9]{4}-){3}[a-z0-9]{12}/IncomingWebhook/[a-z0-9]{32}/[a-z0-9]{8}-([a-z0-9]{4}-){3}[a-z0-9]{12}",
		flags: "",
		keywords: [
			"webhook.office.com",
			"webhookb2",
			"incomingwebhook"
		],
		allow: []
	},
	{
		id: "gl.netlify-access-token",
		pattern: "[\\w.-]{0,50}?(?:netlify)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9=_\\-]{40,46})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		keywords: ["netlify"],
		allow: []
	},
	{
		id: "gl.new-relic-browser-api-token",
		pattern: "[\\w.-]{0,50}?(?:new-relic|newrelic|new_relic)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}(NRJS-[a-f0-9]{19})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		keywords: ["nrjs-"],
		allow: []
	},
	{
		id: "gl.new-relic-insert-key",
		pattern: "[\\w.-]{0,50}?(?:new-relic|newrelic|new_relic)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}(NRII-[a-z0-9-]{32})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		keywords: ["nrii-"],
		allow: []
	},
	{
		id: "gl.new-relic-user-api-id",
		pattern: "[\\w.-]{0,50}?(?:new-relic|newrelic|new_relic)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9]{64})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		keywords: [
			"new-relic",
			"newrelic",
			"new_relic"
		],
		allow: []
	},
	{
		id: "gl.new-relic-user-api-key",
		pattern: "[\\w.-]{0,50}?(?:new-relic|newrelic|new_relic)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}(NRAK-[a-z0-9]{27})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		keywords: ["nrak"],
		allow: []
	},
	{
		id: "gl.notion-api-token",
		pattern: "\\b(ntn_[0-9]{11}[A-Za-z0-9]{32}[A-Za-z0-9]{3})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "",
		entropy: 4,
		keywords: ["ntn_"],
		allow: []
	},
	{
		id: "gl.npm-access-token",
		pattern: "\\b(npm_[a-z0-9]{36})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		entropy: 2,
		keywords: ["npm_"],
		allow: []
	},
	{
		id: "gl.nytimes-access-token",
		pattern: "[\\w.-]{0,50}?(?:nytimes|new-york-times,|newyorktimes)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9=_\\-]{32})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		keywords: [
			"nytimes",
			"new-york-times",
			"newyorktimes"
		],
		allow: []
	},
	{
		id: "gl.octopus-deploy-api-key",
		pattern: "\\b(API-[A-Z0-9]{26})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "",
		entropy: 3,
		keywords: ["api-"],
		allow: []
	},
	{
		id: "gl.okta-access-token",
		pattern: "[\\w.-]{0,50}?(?:[\\w.-]{0,50}?(?:(?:[Oo]kta|OKTA))(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3})(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}(00[\\w=\\-]{40})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		entropy: 4,
		keywords: ["okta"],
		allow: []
	},
	{
		id: "gl.openai-api-key",
		pattern: "\\b(sk-(?:proj|svcacct|admin)-(?:[A-Za-z0-9_-]{74}|[A-Za-z0-9_-]{58})T3BlbkFJ(?:[A-Za-z0-9_-]{74}|[A-Za-z0-9_-]{58})\\b|sk-[a-zA-Z0-9]{20}T3BlbkFJ[a-zA-Z0-9]{20})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "",
		entropy: 3,
		keywords: ["t3blbkfj"],
		allow: []
	},
	{
		id: "gl.openshift-user-token",
		pattern: "\\b(sha256~[\\w-]{43})(?:[^\\w-]|$)",
		flags: "",
		entropy: 3.5,
		keywords: ["sha256~"],
		allow: []
	},
	{
		id: "gl.perplexity-api-key",
		pattern: "\\b(pplx-[a-zA-Z0-9]{48})(?:[\\x60'\"\\s;]|\\\\[nr]|$|\\b)",
		flags: "",
		entropy: 4,
		keywords: ["pplx-"],
		allow: []
	},
	{
		id: "gl.plaid-api-token",
		pattern: "[\\w.-]{0,50}?(?:plaid)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}(access-(?:sandbox|development|production)-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		keywords: ["plaid"],
		allow: []
	},
	{
		id: "gl.plaid-client-id",
		pattern: "[\\w.-]{0,50}?(?:plaid)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9]{24})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		entropy: 3.5,
		keywords: ["plaid"],
		allow: []
	},
	{
		id: "gl.plaid-secret-key",
		pattern: "[\\w.-]{0,50}?(?:plaid)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9]{30})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		entropy: 3.5,
		keywords: ["plaid"],
		allow: []
	},
	{
		id: "gl.planetscale-api-token",
		pattern: "\\b(pscale_tkn_[\\w=\\.-]{32,64})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		entropy: 3,
		keywords: ["pscale_tkn_"],
		allow: []
	},
	{
		id: "gl.planetscale-oauth-token",
		pattern: "\\b(pscale_oauth_[\\w=\\.-]{32,64})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "",
		entropy: 3,
		keywords: ["pscale_oauth_"],
		allow: []
	},
	{
		id: "gl.planetscale-password",
		pattern: "\\b(pscale_pw_[\\w=\\.-]{32,64})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		entropy: 3,
		keywords: ["pscale_pw_"],
		allow: []
	},
	{
		id: "gl.postman-api-token",
		pattern: "\\b(PMAK-[a-f0-9]{24}\\-[a-f0-9]{34})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		entropy: 3,
		keywords: ["pmak-"],
		allow: []
	},
	{
		id: "gl.prefect-api-token",
		pattern: "\\b(pnu_[a-zA-Z0-9]{36})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "",
		entropy: 2,
		keywords: ["pnu_"],
		allow: []
	},
	{
		id: "gl.private-key",
		pattern: "-----BEGIN[ A-Z0-9_-]{0,100}PRIVATE KEY(?: BLOCK)?-----[\\s\\S-]{64,}?KEY(?: BLOCK)?-----",
		flags: "i",
		keywords: ["-----begin"],
		allow: []
	},
	{
		id: "gl.privateai-api-token",
		pattern: "[\\w.-]{0,50}?(?:[\\w.-]{0,50}?(?:private[_-]?ai)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3})(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9]{32})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		entropy: 3,
		keywords: [
			"privateai",
			"private_ai",
			"private-ai"
		],
		allow: []
	},
	{
		id: "gl.pulumi-api-token",
		pattern: "\\b(pul-[a-f0-9]{40})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "",
		entropy: 2,
		keywords: ["pul-"],
		allow: []
	},
	{
		id: "gl.pypi-upload-token",
		pattern: "pypi-AgEIcHlwaS5vcmc[\\w-]{50,1000}",
		flags: "",
		entropy: 3,
		keywords: ["pypi-ageichlwas5vcmc"],
		allow: []
	},
	{
		id: "gl.rapidapi-access-token",
		pattern: "[\\w.-]{0,50}?(?:rapidapi)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9_-]{50})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		keywords: ["rapidapi"],
		allow: []
	},
	{
		id: "gl.readme-api-token",
		pattern: "\\b(rdme_[a-z0-9]{70})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "",
		entropy: 2,
		keywords: ["rdme_"],
		allow: []
	},
	{
		id: "gl.rubygems-api-token",
		pattern: "\\b(rubygems_[a-f0-9]{48})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "",
		entropy: 2,
		keywords: ["rubygems_"],
		allow: []
	},
	{
		id: "gl.scalingo-api-token",
		pattern: "\\b(tk-us-[\\w-]{48})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "",
		entropy: 2,
		keywords: ["tk-us-"],
		allow: []
	},
	{
		id: "gl.sendbird-access-id",
		pattern: "[\\w.-]{0,50}?(?:sendbird)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		keywords: ["sendbird"],
		allow: []
	},
	{
		id: "gl.sendbird-access-token",
		pattern: "[\\w.-]{0,50}?(?:sendbird)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-f0-9]{40})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		keywords: ["sendbird"],
		allow: []
	},
	{
		id: "gl.sendgrid-api-token",
		pattern: "\\b(SG\\.[a-z0-9=_\\-\\.]{66})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		entropy: 2,
		keywords: ["sg."],
		allow: []
	},
	{
		id: "gl.sendinblue-api-token",
		pattern: "\\b(xkeysib-[a-f0-9]{64}\\-[a-z0-9]{16})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		entropy: 2,
		keywords: ["xkeysib-"],
		allow: []
	},
	{
		id: "gl.sentry-access-token",
		pattern: "[\\w.-]{0,50}?(?:sentry)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-f0-9]{64})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		entropy: 3,
		keywords: ["sentry"],
		allow: []
	},
	{
		id: "gl.sentry-org-token",
		pattern: "\\bsntrys_eyJpYXQiO[a-zA-Z0-9+/]{10,200}(?:LCJyZWdpb25fdXJs|InJlZ2lvbl91cmwi|cmVnaW9uX3VybCI6)[a-zA-Z0-9+/]{10,200}={0,2}_[a-zA-Z0-9+/]{43}(?:[^a-zA-Z0-9+/]|$)",
		flags: "",
		entropy: 4.5,
		keywords: ["sntrys_eyjpyxqio"],
		allow: []
	},
	{
		id: "gl.sentry-user-token",
		pattern: "\\b(sntryu_[a-f0-9]{64})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "",
		entropy: 3.5,
		keywords: ["sntryu_"],
		allow: []
	},
	{
		id: "gl.settlemint-application-access-token",
		pattern: "\\b(sm_aat_[a-zA-Z0-9]{16})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "",
		entropy: 3,
		keywords: ["sm_aat"],
		allow: []
	},
	{
		id: "gl.settlemint-personal-access-token",
		pattern: "\\b(sm_pat_[a-zA-Z0-9]{16})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "",
		entropy: 3,
		keywords: ["sm_pat"],
		allow: []
	},
	{
		id: "gl.settlemint-service-access-token",
		pattern: "\\b(sm_sat_[a-zA-Z0-9]{16})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "",
		entropy: 3,
		keywords: ["sm_sat"],
		allow: []
	},
	{
		id: "gl.shippo-api-token",
		pattern: "\\b(shippo_(?:live|test)_[a-fA-F0-9]{40})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "",
		entropy: 2,
		keywords: ["shippo_"],
		allow: []
	},
	{
		id: "gl.shopify-access-token",
		pattern: "shpat_[a-fA-F0-9]{32}",
		flags: "",
		entropy: 2,
		keywords: ["shpat_"],
		allow: []
	},
	{
		id: "gl.shopify-custom-access-token",
		pattern: "shpca_[a-fA-F0-9]{32}",
		flags: "",
		entropy: 2,
		keywords: ["shpca_"],
		allow: []
	},
	{
		id: "gl.shopify-private-app-access-token",
		pattern: "shppa_[a-fA-F0-9]{32}",
		flags: "",
		entropy: 2,
		keywords: ["shppa_"],
		allow: []
	},
	{
		id: "gl.shopify-shared-secret",
		pattern: "shpss_[a-fA-F0-9]{32}",
		flags: "",
		entropy: 2,
		keywords: ["shpss_"],
		allow: []
	},
	{
		id: "gl.sidekiq-secret",
		pattern: "[\\w.-]{0,50}?(?:BUNDLE_ENTERPRISE__CONTRIBSYS__COM|BUNDLE_GEMS__CONTRIBSYS__COM)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-f0-9]{8}:[a-f0-9]{8})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		keywords: ["bundle_enterprise__contribsys__com", "bundle_gems__contribsys__com"],
		allow: []
	},
	{
		id: "gl.sidekiq-sensitive-url",
		pattern: "\\bhttps?://([a-f0-9]{8}:[a-f0-9]{8})@(?:gems.contribsys.com|enterprise.contribsys.com)(?:[\\/|\\#|\\?|:]|$)",
		flags: "i",
		keywords: ["gems.contribsys.com", "enterprise.contribsys.com"],
		allow: []
	},
	{
		id: "gl.slack-app-token",
		pattern: "xapp-\\d-[A-Z0-9]+-\\d+-[a-z0-9]+",
		flags: "i",
		entropy: 2,
		keywords: ["xapp"],
		allow: []
	},
	{
		id: "gl.slack-bot-token",
		pattern: "xoxb-[0-9]{10,13}-[0-9]{10,13}[a-zA-Z0-9-]*",
		flags: "",
		entropy: 3,
		keywords: ["xoxb"],
		allow: []
	},
	{
		id: "gl.slack-config-access-token",
		pattern: "xoxe.xox[bp]-\\d-[A-Z0-9]{163,166}",
		flags: "i",
		entropy: 2,
		keywords: ["xoxe.xoxb-", "xoxe.xoxp-"],
		allow: []
	},
	{
		id: "gl.slack-config-refresh-token",
		pattern: "xoxe-\\d-[A-Z0-9]{146}",
		flags: "i",
		entropy: 2,
		keywords: ["xoxe-"],
		allow: []
	},
	{
		id: "gl.slack-legacy-bot-token",
		pattern: "xoxb-[0-9]{8,14}-[a-zA-Z0-9]{18,26}",
		flags: "",
		entropy: 2,
		keywords: ["xoxb"],
		allow: []
	},
	{
		id: "gl.slack-legacy-token",
		pattern: "xox[os]-\\d+-\\d+-\\d+-[a-fA-F\\d]+",
		flags: "",
		entropy: 2,
		keywords: ["xoxo", "xoxs"],
		allow: []
	},
	{
		id: "gl.slack-legacy-workspace-token",
		pattern: "xox[ar]-(?:\\d-)?[0-9a-zA-Z]{8,48}",
		flags: "",
		entropy: 2,
		keywords: ["xoxa", "xoxr"],
		allow: []
	},
	{
		id: "gl.slack-user-token",
		pattern: "xox[pe](?:-[0-9]{10,13}){3}-[a-zA-Z0-9-]{28,34}",
		flags: "",
		entropy: 2,
		keywords: ["xoxp-", "xoxe-"],
		allow: []
	},
	{
		id: "gl.slack-webhook-url",
		pattern: "(?:https?://)?hooks.slack.com/(?:services|workflows|triggers)/[A-Za-z0-9+/]{43,56}",
		flags: "",
		keywords: ["hooks.slack.com"],
		allow: []
	},
	{
		id: "gl.snyk-api-token",
		pattern: "[\\w.-]{0,50}?(?:snyk[_.-]?(?:(?:api|oauth)[_.-]?)?(?:key|token))(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		keywords: ["snyk"],
		allow: []
	},
	{
		id: "gl.sonar-api-token",
		pattern: "[\\w.-]{0,50}?(?:sonar[_.-]?(login|token))(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}((?:squ_|sqp_|sqa_)?[a-z0-9=_\\-]{40})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		group: 2,
		keywords: ["sonar"],
		allow: []
	},
	{
		id: "gl.sourcegraph-access-token",
		pattern: "\\b(\\b(sgp_(?:[a-fA-F0-9]{16}|local)_[a-fA-F0-9]{40}|sgp_[a-fA-F0-9]{40}|[a-fA-F0-9]{40})\\b)(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		entropy: 3,
		keywords: ["sgp_", "sourcegraph"],
		allow: []
	},
	{
		id: "gl.square-access-token",
		pattern: "\\b((?:EAAA|sq0atp-)[\\w-]{22,60})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "",
		entropy: 2,
		keywords: ["sq0atp-", "eaaa"],
		allow: []
	},
	{
		id: "gl.squarespace-access-token",
		pattern: "[\\w.-]{0,50}?(?:squarespace)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		keywords: ["squarespace"],
		allow: []
	},
	{
		id: "gl.stripe-access-token",
		pattern: "\\b((?:sk|rk)_(?:test|live|prod)_[a-zA-Z0-9]{10,99})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "",
		entropy: 2,
		keywords: [
			"sk_test",
			"sk_live",
			"sk_prod",
			"rk_test",
			"rk_live",
			"rk_prod"
		],
		allow: []
	},
	{
		id: "gl.sumologic-access-id",
		pattern: "[\\w.-]{0,50}?(?:[\\w.-]{0,50}?(?:(?:[Ss]umo|SUMO))(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3})(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}(su[a-zA-Z0-9]{12})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		entropy: 3,
		keywords: ["sumo"],
		allow: []
	},
	{
		id: "gl.sumologic-access-token",
		pattern: "[\\w.-]{0,50}?(?:(?:[Ss]umo|SUMO))(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9]{64})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		entropy: 3,
		keywords: ["sumo"],
		allow: []
	},
	{
		id: "gl.telegram-bot-api-token",
		pattern: "[\\w.-]{0,50}?(?:telegr)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([0-9]{5,16}:(?:A)[a-z0-9_\\-]{34})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		keywords: ["telegr"],
		allow: []
	},
	{
		id: "gl.travisci-access-token",
		pattern: "[\\w.-]{0,50}?(?:travis)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9]{22})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		keywords: ["travis"],
		allow: []
	},
	{
		id: "gl.twilio-api-key",
		pattern: "SK[0-9a-fA-F]{32}",
		flags: "",
		entropy: 3,
		keywords: ["sk"],
		allow: []
	},
	{
		id: "gl.twitch-api-token",
		pattern: "[\\w.-]{0,50}?(?:twitch)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9]{30})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		keywords: ["twitch"],
		allow: []
	},
	{
		id: "gl.twitter-access-secret",
		pattern: "[\\w.-]{0,50}?(?:twitter)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9]{45})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		keywords: ["twitter"],
		allow: []
	},
	{
		id: "gl.twitter-access-token",
		pattern: "[\\w.-]{0,50}?(?:twitter)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([0-9]{15,25}-[a-zA-Z0-9]{20,40})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		keywords: ["twitter"],
		allow: []
	},
	{
		id: "gl.twitter-api-key",
		pattern: "[\\w.-]{0,50}?(?:twitter)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9]{25})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		keywords: ["twitter"],
		allow: []
	},
	{
		id: "gl.twitter-api-secret",
		pattern: "[\\w.-]{0,50}?(?:twitter)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9]{50})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		keywords: ["twitter"],
		allow: []
	},
	{
		id: "gl.twitter-bearer-token",
		pattern: "[\\w.-]{0,50}?(?:twitter)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}(A{22}[a-zA-Z0-9%]{80,100})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		keywords: ["twitter"],
		allow: []
	},
	{
		id: "gl.typeform-api-token",
		pattern: "[\\w.-]{0,50}?(?:typeform)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}(tfp_[a-z0-9\\-_\\.=]{59})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		keywords: ["tfp_"],
		allow: []
	},
	{
		id: "gl.vault-batch-token",
		pattern: "\\b(hvb\\.[\\w-]{138,300})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "",
		entropy: 4,
		keywords: ["hvb."],
		allow: []
	},
	{
		id: "gl.vault-service-token",
		pattern: "\\b((?:hvs\\.[\\w-]{90,120}|s\\.(?:[a-z0-9]{24})))(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		entropy: 3.5,
		keywords: ["hvs.", "s."],
		allow: ["s\\.[A-Za-z]{24}"]
	},
	{
		id: "gl.yandex-access-token",
		pattern: "[\\w.-]{0,50}?(?:yandex)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}(t1\\.[A-Z0-9a-z_-]+[=]{0,2}\\.[A-Z0-9a-z_-]{86}[=]{0,2})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		keywords: ["yandex"],
		allow: []
	},
	{
		id: "gl.yandex-api-key",
		pattern: "[\\w.-]{0,50}?(?:yandex)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}(AQVN[A-Za-z0-9_\\-]{35,38})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		keywords: ["yandex"],
		allow: []
	},
	{
		id: "gl.yandex-aws-access-token",
		pattern: "[\\w.-]{0,50}?(?:yandex)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}(YC[a-zA-Z0-9_\\-]{38})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		keywords: ["yandex"],
		allow: []
	},
	{
		id: "gl.zendesk-secret-key",
		pattern: "[\\w.-]{0,50}?(?:zendesk)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9]{40})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
		flags: "i",
		keywords: ["zendesk"],
		allow: []
	}
];
// src/client/detector/fingerprint.ts
/**
* A stable, non-reversible fingerprint of one text.
*
* Two 32-bit FNV-1a lanes with different offsets, hex-joined: 64 bits of
* collision space is plenty for "is this the same draft" inside one session,
* and the value cannot be walked back to the text it came from.
*
* Both halves compute it: the host over the text it sees at a seam, the client
* over the redacted draft it just produced. The two never coincide — a
* redacted draft contains only placeholders — so this is a correlation aid,
* not a join key.
*/
function textFingerprint(text) {
	let a = 2166136261;
	let b = 16777619;
	for (let i = 0; i < text.length; i += 1) {
		const code = text.charCodeAt(i);
		a ^= code;
		a = Math.imul(a, 16777619);
		b ^= code + i;
		b = Math.imul(b, 2166136261);
	}
	return (a >>> 0).toString(16).padStart(8, "0") + (b >>> 0).toString(16).padStart(8, "0");
}
// src/client/detector/gitleaks.ts
/**
* Adapter from the generated gitleaks rule table to this plugin's `Rule` shape.
*
* gitleaks patterns are built for whole-file scanning: many of them embed a
* context window (`[\w.-]{0,50}?(?:stripe)…`) and capture the secret in a
* group. Two consequences for a composer draft:
*
*  - The capture group is the value worth redacting, so it becomes the hit.
*  - gitleaks' `keywords` list is a scanning-speed hint: the vendor word is
*    already inside the pattern's context window, so requiring it up front
*    never changes the result, only the work done. The engine uses it as a
*    gate over the lowercased draft.
*
* Entropy and allowlist checks are applied to the captured value, matching
* gitleaks' intent.
*/
/** Shannon entropy in bits per character (same measure the engine uses). */
function entropy(value) {
	const counts = /* @__PURE__ */ new Map();
	for (const ch of value) counts.set(ch, (counts.get(ch) ?? 0) + 1);
	let bits = 0;
	for (const count of counts.values()) {
		const p = count / value.length;
		bits -= p * Math.log2(p);
	}
	return bits;
}
const compiled = /* @__PURE__ */ new Map();
/** One compiled RegExp per rule, reused across scans. */
function regexOf(rule) {
	const key = rule.id;
	const cached = compiled.get(key);
	if (cached !== void 0) return cached;
	let regex;
	try {
		regex = new RegExp(rule.pattern, `${rule.flags}g`);
	} catch {
		compiled.set(key, null);
		return null;
	}
	compiled.set(key, regex);
	return regex;
}
/**
* Rules whose only capture group wraps the whole secret (gitleaks' authoring
* convention) report that group; rules with several groups keep the whole
* match, since the extra groups are usually fragments of the match, not the
* secret (e.g. the Microsoft Teams webhook's UUID segments).
*/
function groupOf(rule) {
	if (rule.group !== void 0) return rule.group;
	return countCaptures(rule.pattern) === 1 ? 1 : void 0;
}
function countCaptures(pattern) {
	let count = 0;
	let inClass = false;
	for (let i = 0; i < pattern.length; i += 1) {
		const ch = pattern.charAt(i);
		if (ch === "\\") {
			i += 1;
			continue;
		}
		if (inClass) {
			if (ch === "]") inClass = false;
			continue;
		}
		if (ch === "[") {
			inClass = true;
			continue;
		}
		if (ch === "(") {
			if (pattern.charAt(i + 1) !== "?" || pattern.charAt(i + 2) === "<") count += 1;
		}
	}
	return count;
}
/** A bare hex digest is a hash, never a credential, whatever a rule may say. */
const HEX_DIGEST = /^[0-9a-f]{32}$|^[0-9a-f]{40}$|^[0-9a-f]{56}$|^[0-9a-f]{64}$/i;
/** Generic heuristics that lean on a key-like word alone are medium, not high. */
const GENERIC_RULES = /* @__PURE__ */ new Set(["gl.generic-api-key"]);
const allowCache = /* @__PURE__ */ new Map();
/**
* Splits an allowlist into regexes and `hash:` fingerprints.
*
* The generated table stores literal example keys as `hash:<fnv>` so neither
* the source nor the bundle contains a credential-shaped string (GitHub's
* secret scanning flags those on every push, and the bundler would fold any
* split literal back together). Comparing a fingerprint keeps the exclusion
* exact without keeping the key.
*/
function allowsOf(rule) {
	const cached = allowCache.get(rule.id);
	if (cached !== void 0) return cached;
	const regexes = [];
	const hashes = [];
	for (const source of rule.allow) {
		if (source.startsWith("hash:")) {
			hashes.push(source.slice(5));
			continue;
		}
		try {
			regexes.push(new RegExp(source));
		} catch {}
	}
	const entry = {
		regexes,
		hashes
	};
	allowCache.set(rule.id, entry);
	return entry;
}
/**
* gitleaks rules as plugin rules. Every one is classified `apikey` (they are
* credential signatures by construction) with high confidence, because a
* vendor-prefixed key pattern is far more specific than a generic assignment.
*/
/** `gl.stripe-access-token` → `Stripe access token`. */
function humanLabel(id) {
	const rest = id.replace(/^gl\./, "");
	const words = rest.split("-").filter((part) => part.length > 0);
	const vendor = words[0] ?? rest;
	const vendorLabel = vendor.charAt(0).toUpperCase() + vendor.slice(1);
	return words.length === 1 ? vendorLabel : `${vendorLabel} ${words.slice(1).join(" ")}`;
}
const GITLEAKS_AS_RULES = GITLEAKS_RULES.map((rule) => {
	const adapter = {
		id: rule.id,
		label: humanLabel(rule.id),
		category: "apikey",
		confidence: GENERIC_RULES.has(rule.id) ? "medium" : "high",
		defaultChecked: true,
		trim: true,
		get pattern() {
			return regexOf(rule) ?? /$^/g;
		},
		exclude: (value) => {
			if (HEX_DIGEST.test(value)) return true;
			if (rule.entropy !== void 0 && entropy(value) < rule.entropy) return true;
			const allow = allowsOf(rule);
			if (allow.hashes.length > 0 && allow.hashes.includes(textFingerprint(value))) return true;
			return allow.regexes.some((regex) => regex.test(value));
		}
	};
	const group = groupOf(rule);
	if (group !== void 0) adapter.group = group;
	if (rule.keywords.length > 0) adapter.keywords = rule.keywords.map((keyword) => keyword.toLowerCase());
	return adapter;
});
// src/client/detector/rules/data.ts
/**
* Reference data the rules lean on: code sets, allowlists and small
* classification helpers. Kept apart from the rule definitions so the rules
* file reads as a table and this file as the tables it references.
*/
/** GB/T 2260 现用省级行政区划代码前两位。 */
const CN_PROVINCE_CODES = /* @__PURE__ */ new Set([
	"11",
	"12",
	"13",
	"14",
	"15",
	"21",
	"22",
	"23",
	"31",
	"32",
	"33",
	"34",
	"35",
	"36",
	"37",
	"41",
	"42",
	"43",
	"44",
	"45",
	"46",
	"50",
	"51",
	"52",
	"53",
	"54",
	"61",
	"62",
	"63",
	"64",
	"65",
	"71",
	"81",
	"82",
	"91"
]);
/**
* Mainland area codes (3- and 4-digit) a landline number can start with.
* A code outside this set is far more likely an order number than a phone.
*/
const CN_AREA_CODES = /* @__PURE__ */ new Set([
	"010",
	"020",
	"021",
	"022",
	"023",
	"024",
	"025",
	"027",
	"028",
	"029",
	"0311",
	"0312",
	"0313",
	"0314",
	"0315",
	"0316",
	"0317",
	"0318",
	"0319",
	"0335",
	"0349",
	"0351",
	"0352",
	"0353",
	"0354",
	"0355",
	"0356",
	"0357",
	"0358",
	"0359",
	"0370",
	"0371",
	"0372",
	"0373",
	"0374",
	"0375",
	"0376",
	"0377",
	"0379",
	"0391",
	"0392",
	"0393",
	"0394",
	"0395",
	"0396",
	"0398",
	"0410",
	"0411",
	"0412",
	"0413",
	"0414",
	"0415",
	"0416",
	"0417",
	"0418",
	"0419",
	"0421",
	"0427",
	"0429",
	"0431",
	"0432",
	"0433",
	"0434",
	"0435",
	"0436",
	"0437",
	"0438",
	"0439",
	"0451",
	"0452",
	"0453",
	"0454",
	"0455",
	"0456",
	"0457",
	"0458",
	"0459",
	"0464",
	"0467",
	"0468",
	"0469",
	"0470",
	"0471",
	"0472",
	"0473",
	"0474",
	"0475",
	"0476",
	"0477",
	"0478",
	"0479",
	"0482",
	"0483",
	"0510",
	"0511",
	"0512",
	"0513",
	"0514",
	"0515",
	"0516",
	"0517",
	"0518",
	"0519",
	"0523",
	"0527",
	"0530",
	"0531",
	"0532",
	"0533",
	"0534",
	"0535",
	"0536",
	"0537",
	"0538",
	"0539",
	"0543",
	"0546",
	"0550",
	"0551",
	"0552",
	"0553",
	"0554",
	"0555",
	"0556",
	"0557",
	"0558",
	"0559",
	"0561",
	"0562",
	"0563",
	"0564",
	"0565",
	"0566",
	"0570",
	"0571",
	"0572",
	"0573",
	"0574",
	"0575",
	"0576",
	"0577",
	"0578",
	"0579",
	"0580",
	"0591",
	"0592",
	"0593",
	"0594",
	"0595",
	"0596",
	"0597",
	"0598",
	"0599",
	"0701",
	"0710",
	"0711",
	"0712",
	"0713",
	"0714",
	"0715",
	"0716",
	"0717",
	"0718",
	"0719",
	"0722",
	"0724",
	"0728",
	"0730",
	"0731",
	"0732",
	"0733",
	"0734",
	"0735",
	"0736",
	"0737",
	"0738",
	"0739",
	"0743",
	"0744",
	"0745",
	"0746",
	"0750",
	"0751",
	"0752",
	"0753",
	"0754",
	"0755",
	"0756",
	"0757",
	"0758",
	"0759",
	"0760",
	"0762",
	"0763",
	"0766",
	"0768",
	"0769",
	"0770",
	"0771",
	"0772",
	"0773",
	"0774",
	"0775",
	"0776",
	"0777",
	"0778",
	"0779",
	"0790",
	"0791",
	"0792",
	"0793",
	"0794",
	"0795",
	"0796",
	"0797",
	"0798",
	"0799",
	"0810",
	"0812",
	"0813",
	"0814",
	"0816",
	"0817",
	"0818",
	"0825",
	"0826",
	"0827",
	"0830",
	"0831",
	"0832",
	"0833",
	"0834",
	"0835",
	"0836",
	"0837",
	"0838",
	"0839",
	"0851",
	"0852",
	"0853",
	"0854",
	"0855",
	"0856",
	"0857",
	"0858",
	"0859",
	"0870",
	"0871",
	"0872",
	"0873",
	"0874",
	"0875",
	"0876",
	"0877",
	"0878",
	"0879",
	"0881",
	"0883",
	"0886",
	"0887",
	"0888",
	"0890",
	"0891",
	"0892",
	"0893",
	"0894",
	"0895",
	"0896",
	"0897",
	"0898",
	"0899",
	"0901",
	"0902",
	"0903",
	"0906",
	"0908",
	"0909",
	"0910",
	"0911",
	"0912",
	"0913",
	"0914",
	"0915",
	"0916",
	"0917",
	"0919",
	"0930",
	"0931",
	"0932",
	"0933",
	"0934",
	"0935",
	"0936",
	"0937",
	"0938",
	"0939",
	"0941",
	"0943",
	"0951",
	"0952",
	"0953",
	"0954",
	"0955",
	"0970",
	"0971",
	"0972",
	"0973",
	"0974",
	"0975",
	"0976",
	"0977",
	"0979",
	"0981",
	"0982",
	"0983"
]);
/** RFC1918 / link-local / CGNAT addresses are context, not secrets. */
function isPrivateIPv4(value) {
	const [a, b] = value.split(".").map(Number);
	if (a === 10) return true;
	if (a === 172 && b >= 16 && b <= 31) return true;
	if (a === 192 && b === 168) return true;
	if (a === 100 && b >= 64 && b <= 127) return true;
	return false;
}
/**
* Documentation and example domains (RFC 2606, RFC 6761, and the `.tld`
* placeholders format guides use). Mail sent here never leaves the machine,
* so flagging it only teaches users to distrust the bar.
*/
const PLACEHOLDER_DOMAINS = /* @__PURE__ */ new Set([
	"example.com",
	"example.org",
	"example.net",
	"example.cn",
	"test.com",
	"test.cn",
	"invalid",
	"localhost",
	"local"
]);
/** Whether an email domain is a documentation placeholder. */
function isPlaceholderEmailDomain(domain) {
	return PLACEHOLDER_DOMAINS.has(domain.toLowerCase());
}
/** Local parts that only appear in templates, examples and tooling. */
const PLACEHOLDER_LOCALS = /* @__PURE__ */ new Set([
	"noreply",
	"no-reply",
	"user",
	"your",
	"test",
	"foo",
	"a",
	"me"
]);
/** Whether an email local part is a template placeholder. */
function isPlaceholderEmailLocal(local) {
	return PLACEHOLDER_LOCALS.has(local.toLowerCase());
}
/** Git hosting domains: `git@github.com` is an SSH address, not a mailbox. */
const SCM_DOMAINS = /* @__PURE__ */ new Set([
	"github.com",
	"gitlab.com",
	"bitbucket.org",
	"gitee.com"
]);
/** Whether this looks like an SSH/SCM address rather than a mailbox. */
function isScmAddress(local, domain) {
	if (!SCM_DOMAINS.has(domain.toLowerCase())) return false;
	return /^(?:git|ssh|hg|svn|root|deploy|bot)$/i.test(local);
}
/**
* Values that look like a secret but are placeholders: template variables,
* angle-bracket hints, redaction stars, pure numbers, and the word "your"
* or "example" used as a prefix/suffix.
*/
function isPlaceholderSecret(value) {
	if (value.length === 0) return false;
	if (/\$\{|^<|\*{3,}|^x{4,}$/i.test(value)) return true;
	if (/^\d+$/.test(value)) return true;
	if (/^(?:null|none|undefined|true|false)$/i.test(value)) return true;
	return /(?:^|[-_])your(?:[-_]|$)|(?:^|[-_])placeholder(?:[-_]|$)|(?:^|[-_])example(?:[-_]|$)/i.test(value);
}
/** Shannon entropy in bits per character. */
function shannonEntropy$1(value) {
	if (value.length === 0) return 0;
	const counts = /* @__PURE__ */ new Map();
	for (const ch of value) counts.set(ch, (counts.get(ch) ?? 0) + 1);
	let bits = 0;
	for (const count of counts.values()) {
		const p = count / value.length;
		bits -= p * Math.log2(p);
	}
	return bits;
}
/**
* A credential body has to look like one: gitleaks gates its key patterns on
* entropy for exactly this reason. `sk-aaaaaaaa…` and `ghp_0000…` match the
* shape but carry no information, so they are padding in a test fixture or a
* redacted log line, not a secret. 2.5 bits/char is well below a real random
* key (~4–5) and well above a repeated or sequential run (~0–1).
*/
function looksLikeCredentialBody(value) {
	const body = value.replace(/^(?:sk|pk|rk|gh[pousr]|github_pat|xox[abprs]|AIza|AKIA|LTAI|AKID|npm|dop_v1|glpat)[-_]?/i, "");
	if (body.length < 8) return true;
	if (/^(.)\1+$/.test(body)) return false;
	if (/^(.{1,4})\1+$/.test(body)) return false;
	if (isSteppingSequence(body)) return false;
	return shannonEntropy$1(body) >= 2.5;
}
/**
* Whether the body is a simple progression: one that steps by a constant
* delta, or one that cycles through a short run (`0123456789012…`). A real
* key is not a counter and not a repeated cycle.
*/
function isSteppingSequence(body) {
	if (body.length < 6) return false;
	const deltas = /* @__PURE__ */ new Set();
	for (let i = 1; i < body.length; i += 1) deltas.add(((body.charCodeAt(i) - body.charCodeAt(i - 1)) % 256 + 256) % 256);
	if (deltas.size <= 2) return true;
	for (let period = 1; period <= Math.min(8, body.length / 2); period += 1) if (body.slice(0, period).repeat(Math.ceil(body.length / period)).slice(0, body.length) === body) return true;
	return false;
}
// src/client/detector/rules/credentials.ts
const CREDENTIAL_RULES = [
	{
		id: "key.openai",
		reason: "prefix",
		label: "OpenAI 密钥",
		category: "apikey",
		confidence: "high",
		defaultChecked: true,
		pattern: /(?<![0-9A-Za-z])sk-[A-Za-z0-9_-]{20,}/g,
		exclude: (value) => /^sk-(?:x{4,}|test|your|example|ant-|or-|proj-|svcacct-|admin-)/i.test(value) || !looksLikeCredentialBody(value)
	},
	{
		id: "key.github",
		reason: "prefix",
		label: "GitHub 令牌",
		category: "apikey",
		confidence: "high",
		defaultChecked: true,
		pattern: /(?<![0-9A-Za-z])(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{40,})/g,
		exclude: (value) => !looksLikeCredentialBody(value)
	},
	{
		id: "key.aws",
		reason: "prefix",
		label: "AWS 密钥",
		category: "apikey",
		confidence: "high",
		defaultChecked: true,
		pattern: /(?<![0-9A-Za-z])(?:AKIA[0-9A-Z]{16}|aws_secret_access_key[ \t]*[:=][ \t]*['"]?([A-Za-z0-9/+=]{16,}))/g,
		group: 1,
		exclude: isPlaceholderSecret
	},
	{
		id: "key.slackgoogle",
		reason: "prefix",
		label: "Slack/Google 密钥",
		category: "apikey",
		confidence: "high",
		defaultChecked: true,
		pattern: /(?<![0-9A-Za-z])(?:xox[abprs]-[A-Za-z0-9-]{10,}|AIza[0-9A-Za-z_-]{35})/g
	},
	{
		id: "key.aliyun",
		reason: "prefix",
		label: "阿里云 AccessKey",
		category: "apikey",
		confidence: "high",
		defaultChecked: true,
		pattern: /(?<![0-9A-Za-z])LTAI[A-Za-z0-9]{12,20}(?![0-9A-Za-z])/g
	},
	{
		id: "key.tencent",
		reason: "prefix",
		label: "腾讯云 SecretId",
		category: "apikey",
		confidence: "high",
		defaultChecked: true,
		pattern: /(?<![0-9A-Za-z])AKID[A-Za-z0-9]{13,32}(?![0-9A-Za-z])/g
	},
	{
		id: "key.huawei",
		reason: "prefix",
		label: "华为云密钥",
		category: "apikey",
		confidence: "medium",
		defaultChecked: true,
		pattern: /(?<![0-9A-Za-z])[A-Z0-9]{20}(?![0-9A-Za-z])(?=.*(?:huawei|hwclouds|华为云))/gi
	},
	{
		id: "key.azure-storage",
		reason: "prefix",
		label: "Azure 存储密钥",
		category: "apikey",
		confidence: "high",
		defaultChecked: true,
		pattern: /AccountKey=([A-Za-z0-9+/]{40,}={0,2})/g,
		group: 1
	},
	{
		id: "key.digitalocean",
		reason: "prefix",
		label: "DigitalOcean 令牌",
		category: "apikey",
		confidence: "high",
		defaultChecked: true,
		pattern: /(?<![0-9A-Za-z])dop_v1_[a-f0-9]{64}(?![0-9A-Za-z])/g
	},
	{
		id: "key.npm",
		reason: "prefix",
		label: "npm 令牌",
		category: "apikey",
		confidence: "high",
		defaultChecked: true,
		pattern: /(?<![0-9A-Za-z])npm_[A-Za-z0-9]{36}(?![0-9A-Za-z])/g
	},
	{
		id: "jwt",
		reason: "prefix",
		label: "JWT 令牌",
		category: "apikey",
		confidence: "high",
		defaultChecked: true,
		pattern: /eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}/g
	},
	{
		id: "bearer",
		label: "Bearer 令牌",
		category: "apikey",
		confidence: "medium",
		defaultChecked: true,
		pattern: /bearer\s+[A-Za-z0-9._~+/-]{20,}={0,2}/gi
	},
	{
		id: "pem",
		reason: "shape",
		label: "私钥文件",
		category: "pem",
		confidence: "high",
		defaultChecked: true,
		pattern: /-----BEGIN [A-Z0-9 ]*PRIVATE KEY-----[\s\S]*?-----END [A-Z0-9 ]*PRIVATE KEY-----/g
	},
	{
		id: "assign",
		label: "密钥赋值",
		category: "secret",
		confidence: "medium",
		defaultChecked: true,
		pattern: /(?:api[_-]?key|apikey|secret|token|password|passwd|pwd|access[_-]?key|client[_-]?secret|private[_-]?key|auth[_-]?token|session[_-]?key)\s*[:=]\s*['"]?([^\s'"`]{6,})/gi,
		group: 1,
		exclude: isPlaceholderSecret
	},
	{
		id: "assign.cn",
		label: "中文密钥赋值",
		category: "secret",
		confidence: "medium",
		defaultChecked: true,
		pattern: /(?:密码|口令|密钥|秘钥|令牌|私钥|访问密钥|账号|帐号|卡号|验证码|身份证号?)\s*[:：=]\s*['"]?([^\s'"`，。；,;]{4,})/g,
		group: 1,
		exclude: (value) => /^[*x]{3,}$|^<|^\$\{/.test(value)
	}
];
// src/client/detector/checksum.ts
const CN_ID_WEIGHTS = [
	7,
	9,
	10,
	5,
	8,
	4,
	2,
	1,
	6,
	3,
	7,
	9,
	10,
	5,
	8,
	4,
	2
];
const CN_ID_CHECK = "10X98765432";
function luhnValid(digits) {
	if (!/^\d+$/.test(digits)) return false;
	let sum = 0;
	let doubled = false;
	for (let i = digits.length - 1; i >= 0; i--) {
		let d = digits.charCodeAt(i) - 48;
		if (doubled) {
			d *= 2;
			if (d > 9) d -= 9;
		}
		sum += d;
		doubled = !doubled;
	}
	return sum % 10 === 0;
}
function cnIdChecksumChar(digits17) {
	let sum = 0;
	for (const [i, w] of CN_ID_WEIGHTS.entries()) sum += Number(digits17.charAt(i)) * w;
	return CN_ID_CHECK.charAt(sum % 11);
}
function cnIdChecksumOk(value) {
	if (!/^\d{17}[\dXx]$/.test(value)) return false;
	return cnIdChecksumChar(value.slice(0, 17)) === value.charAt(17).toUpperCase();
}
function cnIdBirthDateOk(value, now = /* @__PURE__ */ new Date()) {
	const s = value.slice(6, 14);
	if (!/^\d{8}$/.test(s)) return false;
	const year = Number(s.slice(0, 4));
	const month = Number(s.slice(4, 6));
	const day = Number(s.slice(6, 8));
	if (year < 1900) return false;
	if (month < 1 || month > 12) return false;
	const date = new Date(year, month - 1, day);
	if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return false;
	return date.getTime() <= now.getTime();
}
const CN_ID_AREA_CODES = CN_PROVINCE_CODES;
function cnIdAreaOk(value) {
	return CN_ID_AREA_CODES.has(value.slice(0, 2));
}
/**
* 15-digit legacy ID cards carry a two-digit year (`YYMMDD` in positions 6–11).
* The century is inferred the way the standard does: 19xx for cards issued
* before the 18-digit switch, so a `YY` of 00–30 reads as 20xx only when that
* date is not in the future.
* @param value - the 15-digit candidate.
* @param now - reference date for the future check.
* @returns whether the embedded birth date is real and not in the future.
*/
function cnOldIdBirthDateOk(value, now = /* @__PURE__ */ new Date()) {
	if (!/^\d{15}$/.test(value)) return false;
	const yy = Number(value.slice(6, 8));
	const month = Number(value.slice(8, 10));
	const day = Number(value.slice(10, 12));
	if (month < 1 || month > 12) return false;
	const candidates = [1900 + yy, 2e3 + yy];
	for (const year of candidates) {
		const date = new Date(year, month - 1, day);
		if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) continue;
		if (date.getTime() <= now.getTime()) return true;
	}
	return false;
}
/**
* Hong Kong ID: one or two letters, six digits, and a check digit that may be
* wrapped in parentheses. Weights 9..2 over the letter values and digits.
* @param value - candidate such as `A123456(3)` or `AB987654(1)`.
* @returns whether the check digit matches.
*/
function hkIdChecksumOk(value) {
	const match = /^([A-Z]{1,2})(\d{6})\(?(\d|A)\)?$/i.exec(value.trim());
	if (match === null) return false;
	const letters = match[1].toUpperCase();
	const digits = match[2];
	const check = match[3].toUpperCase();
	let sum = 0;
	let weight = 9;
	for (const ch of letters) {
		sum += (ch.charCodeAt(0) - 55) * weight;
		weight -= 1;
	}
	for (const ch of digits) {
		sum += Number(ch) * weight;
		weight -= 1;
	}
	const remainder = sum % 11;
	return check === (remainder === 0 ? "0" : remainder === 1 ? "A" : String(11 - remainder));
}
/**
* Taiwan ID: one letter, a sex digit (1 or 2), eight digits. The letter maps to
* a two-digit code and the whole thing is checked modulo 10.
* @param value - candidate such as `A123456789`.
* @returns whether the check digit matches.
*/
function twIdChecksumOk(value) {
	const match = /^([A-Z])([12])(\d{8})$/i.exec(value.trim());
	if (match === null) return false;
	const index = "ABCDEFGHJKLMNPQRSTUVXYWZIO".indexOf(match[1].toUpperCase());
	if (index < 0) return false;
	const code = index + 10;
	let sum = Math.floor(code / 10) + code % 10 * 9;
	const rest = match[2] + match[3];
	for (let i = 0; i < 9; i += 1) sum += Number(rest.charAt(i)) * (8 - i);
	return (sum + Number(rest.charAt(8))) % 10 === 0;
}
/** GB 32100-2015 charset (no I, O, Z, S, V). */
const USCC_CHARSET = "0123456789ABCDEFGHJKLMNPQRTUWXY";
const USCC_WEIGHTS = [
	1,
	3,
	9,
	27,
	19,
	26,
	16,
	17,
	20,
	29,
	25,
	13,
	8,
	24,
	10,
	30,
	28
];
/**
* Unified social credit code (统一社会信用代码): 18 chars, GB 32100-2015
* checksum. Department codes are not verified — the checksum alone already
* makes a random 18-char token a 1-in-31 coincidence.
* @param value - candidate such as `91350100M000100Y43`.
* @returns whether the check character matches.
*/
function usccChecksumOk(value) {
	if (!/^[0-9A-HJ-NP-RT-Y]{18}$/i.test(value)) return false;
	const chars = value.toUpperCase();
	let sum = 0;
	for (let i = 0; i < 17; i += 1) {
		const index = USCC_CHARSET.indexOf(chars.charAt(i));
		if (index < 0) return false;
		sum += index * USCC_WEIGHTS[i];
	}
	const expected = USCC_CHARSET.charAt((31 - sum % 31) % 31);
	return chars.charAt(17) === expected;
}
// src/client/detector/rules/financial.ts
/**
* 金融标识：银行卡、IBAN、加密货币地址。
*
* 银行卡靠 Luhn 自证；IBAN 靠 mod-97；加密货币地址靠固定前缀与长度。
* 三类都是"要么完全匹配、要么完全不匹配"，不需要额外的上下文判断。
*/
const FINANCIAL_RULES = [
	{
		id: "bank.cn",
		label: "银行卡",
		category: "bankcard",
		confidence: "medium",
		defaultChecked: true,
		pattern: /(?<![0-9A-Za-z])[2-6]\d{12,18}(?![0-9A-Za-z])/g,
		validate: luhnValid
	},
	{
		id: "bank.iban",
		label: "IBAN",
		category: "bankcard",
		confidence: "high",
		defaultChecked: true,
		pattern: /(?<![0-9A-Za-z])[A-Z]{2}\d{2}(?:[ ]?[A-Z0-9]{4}){2,7}(?:[ ]?[A-Z0-9]{1,4})?(?![0-9A-Za-z])/g,
		validate: ibanChecksumOk
	},
	{
		id: "crypto.btc",
		reason: "shape",
		label: "比特币地址",
		category: "crypto",
		confidence: "medium",
		defaultChecked: false,
		pattern: /(?<![0-9A-Za-z])(?:bc1[a-z0-9]{25,62}|[13][a-km-zA-HJ-NP-Z1-9]{25,34})(?![0-9A-Za-z])/g,
		validate: (value) => !/^\d+$/.test(value)
	},
	{
		id: "crypto.eth",
		reason: "shape",
		label: "以太坊地址",
		category: "crypto",
		confidence: "medium",
		defaultChecked: false,
		pattern: /(?<![0-9A-Za-z])0x[0-9a-fA-F]{40}(?![0-9A-Za-z])/g
	},
	{
		id: "crypto.mnemonic",
		reason: "shape",
		label: "助记词",
		category: "secret",
		confidence: "high",
		defaultChecked: true,
		pattern: /(?:助记词|助记短语|mnemonic|seed phrase|recovery phrase)\s*[:：=]?\s*((?:[a-z]{3,8}[ \t]+){11,23}[a-z]{3,8})/gi,
		group: 1
	}
];
/**
* IBAN mod-97 check (ISO 13616): move the first four characters to the end,
* map letters to 10–35, and the whole number must be ≡ 1 (mod 97).
* @param value - candidate with optional spaces.
* @returns whether the check digits are valid.
*/
function ibanChecksumOk(value) {
	const compact = value.replace(/\s/g, "").toUpperCase();
	if (!/^[A-Z]{2}\d{2}[A-Z0-9]{10,30}$/.test(compact)) return false;
	const rearranged = compact.slice(4) + compact.slice(0, 4);
	let remainder = 0;
	for (const ch of rearranged) {
		const chunk = /[A-Z]/.test(ch) ? String(ch.charCodeAt(0) - 55) : ch;
		for (const digit of chunk) remainder = (remainder * 10 + Number(digit)) % 97;
	}
	return remainder === 1;
}
// src/client/detector/rules/international.ts
const INTERNATIONAL_RULES = [
	{
		id: "phone.e164",
		reason: "shape",
		label: "国际号码",
		category: "phone",
		confidence: "medium",
		defaultChecked: false,
		pattern: /(?<![0-9A-Za-z+])\+(?!86\b)(\d{1,3}(?:[-\s]?\(?\d{1,4}\)?){2,5})(?![0-9A-Za-z])/g,
		validate: (value) => {
			const digits = value.replace(/[^\d]/g, "");
			return digits.length >= 7 && digits.length <= 15;
		}
	},
	{
		id: "phone.us",
		reason: "shape",
		label: "北美号码",
		category: "phone",
		confidence: "medium",
		defaultChecked: false,
		pattern: /(?<![0-9A-Za-z])\(?([2-9]\d{2})\)?[-\s]?([2-9]\d{2})[-\s]?(\d{4})(?![0-9A-Za-z])/g,
		exclude: (value) => /^\(?(?:400|800|888|999)/.test(value)
	},
	{
		id: "phone.uk",
		reason: "shape",
		label: "英国号码",
		category: "phone",
		confidence: "medium",
		defaultChecked: false,
		pattern: /(?<![0-9A-Za-z])0(?:1\d{3}|2\d|3\d{2}|7\d{3}|8\d{3})[-\s]?\d{3,4}[-\s]?\d{4}(?![0-9A-Za-z])/g
	}
];
// src/client/detector/rules/network.ts
const NETWORK_RULES = [
	{
		id: "net.ipv4",
		label: "IPv4 地址",
		reason: "shape",
		category: "network",
		confidence: "medium",
		defaultChecked: true,
		pattern: /(?<![0-9A-Za-z.])(?:\d{1,3}\.){3}\d{1,3}(?![0-9A-Za-z.])/g,
		validate: (value) => value.split(".").every((part) => Number(part) <= 255 && !/^0\d/.test(part)),
		exclude: (value) => /^(?:0\.0\.0\.0|127\.|255\.255\.255\.255|169\.254\.)/.test(value),
		confidenceFor: (value) => isPrivateIPv4(value) ? "low" : "medium"
	},
	{
		id: "net.mac",
		label: "MAC 地址",
		reason: "shape",
		category: "network",
		confidence: "low",
		defaultChecked: false,
		pattern: /(?<![0-9A-Za-z])(?:[0-9A-Fa-f]{2}[:-]){5}[0-9A-Fa-f]{2}(?![0-9A-Za-z])/g
	},
	{
		id: "net.ipv6",
		label: "IPv6 地址",
		reason: "shape",
		category: "network",
		confidence: "low",
		defaultChecked: false,
		pattern: /(?<![0-9A-Za-z:])(?:[0-9A-Fa-f]{1,4}:){2,7}[0-9A-Fa-f]{0,4}(?![0-9A-Za-z:])/g,
		validate: (value) => {
			if (value.replace(/[^:]/g, "").length < 2) return false;
			if (/^(?:\d{1,2}:){2,3}\d{2}$/.test(value) && !/[A-Fa-f]/.test(value)) return false;
			return true;
		},
		exclude: (value) => /^(?:::1|::|fe80:)/i.test(value)
	},
	{
		id: "dsn",
		label: "数据库连接串",
		reason: "context",
		category: "dsn",
		confidence: "high",
		defaultChecked: true,
		pattern: /(?:mongodb(?:\+srv)?|postgres(?:ql)?|mysql|redis|rediss|amqp|amqps|mssql|clickhouse|kafka|cassandra|elasticsearch|memcached|neo4j|influxdb):\/\/[^\s:@/]+(?::[^\s@/]*)?@/gi
	},
	{
		id: "web.url.credentials",
		label: "URL 内嵌密码",
		reason: "context",
		category: "dsn",
		confidence: "high",
		defaultChecked: true,
		pattern: /(?:https?|ftp|ftps|sftp|smtp|smtps|ldap|ldaps|git|svn):\/\/[^\s:@/]+:[^\s@/]+@[^\s]+/gi
	},
	{
		id: "web.url.query-secret",
		label: "URL 查询参数密钥",
		reason: "context",
		category: "dsn",
		confidence: "high",
		defaultChecked: true,
		pattern: /[?&](?:access[_-]?token|token|api[_-]?key|apikey|key|secret|signature|sig|password|passwd|pwd|auth|code)=([^&\s#]{8,})/gi,
		group: 1
	},
	{
		id: "webhook.wecom",
		reason: "prefix",
		label: "企业微信 webhook",
		category: "dsn",
		confidence: "high",
		defaultChecked: true,
		pattern: /https:\/\/qyapi\.weixin\.qq\.com\/cgi-bin\/webhook\/send\?key=[0-9A-Za-z-]{10,}/gi
	},
	{
		id: "webhook.dingtalk",
		reason: "prefix",
		label: "钉钉 webhook",
		category: "dsn",
		confidence: "high",
		defaultChecked: true,
		pattern: /https:\/\/oapi\.dingtalk\.com\/robot\/send\?access_token=[0-9A-Za-z]{20,}(?:&[^\s]*)?/gi
	},
	{
		id: "webhook.feishu",
		reason: "prefix",
		label: "飞书 webhook",
		category: "dsn",
		confidence: "high",
		defaultChecked: true,
		pattern: /https:\/\/open\.(?:feishu\.cn|larksuite\.com)\/open-apis\/bot\/v2\/hook\/[0-9A-Za-z-]{10,}/gi
	},
	{
		id: "webhook.slack",
		reason: "prefix",
		label: "Slack webhook",
		category: "dsn",
		confidence: "high",
		defaultChecked: true,
		pattern: /https:\/\/hooks\.slack\.com\/services\/[A-Z0-9]{8,}\/[A-Z0-9]{8,}\/[A-Za-z0-9]{20,}/g
	}
];
// src/client/detector/rules/personal.ts
/**
* 个人身份与联系方式：手机、固话、身份证、其它证件、邮箱。
*
* 这一族的共同点：命中的是**人的标识**，所以边界规则比模式本身更重要——
* 前后不能紧邻字母数字，否则订单号、哈希、长编号都会误报；能用校验位的
* 一律用校验位（身份证 MOD 11-2、港澳台、统一社会信用代码）。
*/
const PERSONAL_RULES = [
	{
		id: "phone.cn",
		reason: "shape",
		label: "大陆手机号",
		category: "phone",
		confidence: "high",
		defaultChecked: true,
		pattern: /(?<![0-9A-Za-z])(?:\+?86[-\s]?)?1[3-9]\d(?:[-\s]?\d{4}){2}(?![0-9A-Za-z])/g
	},
	{
		id: "phone.landline",
		reason: "shape",
		label: "大陆固话",
		category: "phone",
		confidence: "medium",
		defaultChecked: true,
		pattern: /(?<![0-9A-Za-z])0\d{2,3}[-\s]?\d{7,8}(?![0-9A-Za-z])/g,
		validate: (value) => {
			const digits = value.replace(/[-\s]/g, "");
			return CN_AREA_CODES.has(digits.slice(0, 3)) || CN_AREA_CODES.has(digits.slice(0, 4));
		}
	},
	{
		id: "id.cn18",
		label: "18 位身份证",
		category: "idcard",
		confidence: "high",
		defaultChecked: true,
		pattern: /(?<![0-9A-Za-z])\d{17}[0-9Xx](?![0-9A-Za-z])/g,
		validate: (value) => cnIdChecksumOk(value) && cnIdBirthDateOk(value),
		confidenceFor: (value) => cnIdAreaOk(value) ? "high" : "medium"
	},
	{
		id: "id.cn15",
		label: "15 位旧身份证",
		category: "idcard",
		confidence: "medium",
		defaultChecked: false,
		pattern: /(?<![0-9A-Za-z])\d{15}(?![0-9A-Za-z])/g,
		validate: (value) => cnOldIdBirthDateOk(value)
	},
	{
		id: "id.hk",
		label: "香港身份证",
		category: "identity",
		confidence: "high",
		defaultChecked: true,
		pattern: /(?<![0-9A-Za-z])[A-Z]{1,2}\d{6}\(?[\dA]\)?(?![0-9A-Za-z])/g,
		validate: hkIdChecksumOk
	},
	{
		id: "id.tw",
		label: "台湾身份证",
		category: "identity",
		confidence: "high",
		defaultChecked: true,
		pattern: /(?<![0-9A-Za-z])[A-Z][12]\d{8}(?![0-9A-Za-z])/g,
		validate: twIdChecksumOk
	},
	{
		id: "id.uscc",
		label: "统一社会信用代码",
		category: "identity",
		confidence: "medium",
		defaultChecked: false,
		pattern: /(?<![0-9A-Za-z])[0-9A-HJ-NP-RT-Y]{18}(?![0-9A-Za-z])/gi,
		validate: usccChecksumOk
	},
	{
		id: "id.passport.cn",
		reason: "shape",
		label: "中国护照",
		category: "identity",
		confidence: "medium",
		defaultChecked: false,
		pattern: /(?<![0-9A-Za-z])[EGDSP]\d{8}(?![0-9A-Za-z])/g
	},
	{
		id: "id.permits",
		reason: "shape",
		label: "港澳台通行证",
		category: "identity",
		confidence: "medium",
		defaultChecked: false,
		pattern: /(?<![0-9A-Za-z])C\d{8}(?![0-9A-Za-z])/g
	},
	{
		id: "id.driver.cn",
		label: "驾驶证",
		anchored: true,
		category: "identity",
		confidence: "medium",
		defaultChecked: false,
		pattern: /(?:驾驶证|驾照|档案编号)\s*[:：]?\s*(\d{12})(?!\d)/g,
		group: 1
	},
	{
		id: "id.military.cn",
		label: "军官证",
		anchored: true,
		category: "identity",
		confidence: "medium",
		defaultChecked: false,
		pattern: /(?:军官证|士兵证|军人证|警官证)\s*[:：]?\s*([A-Za-z0-9-]{6,20})(?![A-Za-z0-9-])/g,
		group: 1
	},
	{
		id: "id.foreign-permanent",
		reason: "shape",
		label: "外国人永居证",
		category: "identity",
		confidence: "medium",
		defaultChecked: false,
		pattern: /(?<![0-9A-Za-z])[A-Z]{3}\d{12}(?![0-9A-Za-z])/g
	},
	{
		id: "plate.cn",
		reason: "shape",
		label: "车牌",
		category: "identity",
		confidence: "low",
		defaultChecked: false,
		pattern: /(?<![0-9A-Za-z一-龥])[京津沪渝冀豫云辽黑湘皖鲁新苏浙赣鄂桂甘晋蒙陕吉闽贵粤青藏川宁琼][A-HJ-NP-Z][A-HJ-NP-Z0-9]{4,5}[A-HJ-NP-Z0-9挂学警港澳]?(?![0-9A-Za-z])/g
	},
	{
		id: "email",
		reason: "shape",
		label: "邮箱",
		category: "email",
		confidence: "high",
		defaultChecked: true,
		pattern: /(?<![0-9A-Za-z._%+-])[A-Za-z0-9._%+-]{2,}@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}(?![0-9A-Za-z-])/g,
		exclude: (value) => {
			const at = value.lastIndexOf("@");
			const local = value.slice(0, at);
			const domain = value.slice(at + 1);
			if (isPlaceholderEmailDomain(domain)) return true;
			if (isPlaceholderEmailLocal(local)) return true;
			if (isScmAddress(local, domain)) return true;
			return /\.(?:tld|domain|email|host|site|corp)$/i.test(domain);
		}
	}
];
// src/client/detector/rules/pii.ts
/**
* 带标签的中文 PII 与海外个人标识。
*
* 规则方案的边界在这里最清楚：无标签的"张三今天来公司"认不出来，但
* `姓名：张三` 这类写法几乎没有歧义。所以这一族全部要求标签，宁可漏报
* 也不误报——误报会让用户关掉整个插件。
*/
/** 中文标签 → 值。标签与值之间允许冒号、等号、空格。 */
function labelled(labels, valuePattern, flags = "") {
	return new RegExp(`(?:${labels})\\s*[:：=]?\\s*(${valuePattern})`, flags);
}
const PII_RULES = [
	{
		id: "pii.name.cn",
		label: "中文姓名",
		anchored: true,
		category: "identity",
		confidence: "medium",
		defaultChecked: true,
		pattern: labelled("姓名|名字|真实姓名|联系人|收件人|客户名|用户名|开户名|持卡人", "[\\u4e00-\\u9fa5]{2,4}(?![\\u4e00-\\u9fa5])", "g"),
		group: 1
	},
	{
		id: "pii.address.cn",
		label: "中文地址",
		anchored: true,
		category: "identity",
		confidence: "medium",
		defaultChecked: true,
		pattern: labelled("地址|住址|收货地址|家庭住址|寄件地址|办公地址", "[\\u4e00-\\u9fa5A-Za-z0-9#\\-号栋室楼层单元路街道镇乡村区县市省]{6,60}", "g"),
		group: 1
	},
	{
		id: "pii.wechat",
		label: "微信号",
		anchored: true,
		category: "identity",
		confidence: "medium",
		defaultChecked: true,
		pattern: /(?<![0-9A-Za-z])(?:wxid_[A-Za-z0-9_-]{10,}|(?:微信号|微信)\s*[:：]\s*[A-Za-z][A-Za-z0-9_-]{5,19})(?![0-9A-Za-z])/gi
	},
	{
		id: "pii.qq",
		label: "QQ 号",
		anchored: true,
		category: "identity",
		confidence: "medium",
		defaultChecked: true,
		pattern: /(?:QQ号?|企鹅号)\s*[:：]?\s*(\d{5,11})(?!\d)/gi,
		group: 1
	},
	{
		id: "pii.student-no",
		label: "学号/工号",
		anchored: true,
		category: "identity",
		confidence: "medium",
		defaultChecked: false,
		pattern: /(?:学号|工号|员工号|工牌号|员工编号|员工工号)\s*[:：]?\s*([A-Za-z0-9-]{4,20})(?![A-Za-z0-9-])/g,
		group: 1
	},
	{
		id: "pii.medical",
		label: "病历/医保号",
		anchored: true,
		category: "identity",
		confidence: "medium",
		defaultChecked: false,
		pattern: /(?:病历号|医保卡号?|社保卡号?|就诊卡号?|住院号)\s*[:：]?\s*([A-Za-z0-9-]{6,24})(?![A-Za-z0-9-])/g,
		group: 1
	},
	{
		id: "pii.insurance",
		label: "保单号",
		anchored: true,
		category: "identity",
		confidence: "medium",
		defaultChecked: false,
		pattern: /(?:保单号|保险单号|投保单号)\s*[:：]?\s*([A-Za-z0-9-]{8,24})(?![A-Za-z0-9-])/g,
		group: 1
	},
	{
		id: "pii.securities",
		label: "证券账户",
		anchored: true,
		category: "identity",
		confidence: "medium",
		defaultChecked: false,
		pattern: /(?:证券账户|资金账号|股东代码|证券账号)\s*[:：]?\s*([A-Za-z0-9]{8,20})(?![A-Za-z0-9])/g,
		group: 1
	},
	{
		id: "id.us.ssn",
		label: "美国 SSN",
		anchored: true,
		category: "identity",
		confidence: "medium",
		defaultChecked: false,
		pattern: /(?<![0-9A-Za-z])(\d{3})-(?!00)\d{2}-(?!0000)\d{4}(?![0-9A-Za-z])/g,
		validate: (value) => {
			const area = value.slice(0, 3);
			return area !== "000" && area !== "666" && !area.startsWith("9");
		}
	},
	{
		id: "id.uk.nino",
		label: "英国 NINO",
		anchored: true,
		category: "identity",
		confidence: "medium",
		defaultChecked: false,
		pattern: /(?<![0-9A-Za-z])[A-CEGHJ-PR-TW-Z]{2}\s?\d{2}\s?\d{2}\s?\d{2}\s?[A-D](?![0-9A-Za-z])/gi
	},
	{
		id: "id.jp.mynumber",
		label: "日本个人编号",
		anchored: true,
		category: "identity",
		confidence: "medium",
		defaultChecked: false,
		pattern: /(?:マイナンバー|個人番号|个人编号|My Number)\s*[:：]?\s*(\d{4}\s?\d{4}\s?\d{4})(?!\d)/gi,
		group: 1
	},
	{
		id: "id.kr.rrn",
		label: "韩国居民号",
		anchored: true,
		category: "identity",
		confidence: "medium",
		defaultChecked: false,
		pattern: /(?<![0-9A-Za-z])\d{6}-?[1-4]\d{6}(?![0-9A-Za-z])/g,
		validate: (value) => {
			const digits = value.replace("-", "");
			const month = Number(digits.slice(2, 4));
			const day = Number(digits.slice(4, 6));
			return month >= 1 && month <= 12 && day >= 1 && day <= 31;
		}
	},
	{
		id: "id.eu.vat",
		label: "欧盟 VAT",
		anchored: true,
		category: "identity",
		confidence: "medium",
		defaultChecked: false,
		pattern: /(?<![0-9A-Za-z])(?:AT|BE|BG|CY|CZ|DE|DK|EE|EL|ES|FI|FR|HR|HU|IE|IT|LT|LU|LV|MT|NL|PL|PT|RO|SE|SI|SK)[0-9A-Z]{8,12}(?![0-9A-Za-z])/g
	},
	{
		id: "id.ca.sin",
		label: "加拿大 SIN",
		anchored: true,
		category: "identity",
		confidence: "medium",
		defaultChecked: false,
		pattern: /(?:SIN|Social Insurance Number)\s*[:：]?\s*(\d{3}[ -]?\d{3}[ -]?\d{3})(?!\d)/gi,
		group: 1,
		validate: (value) => luhnValid(value.replace(/[ -]/g, ""))
	}
];
// src/client/detector/engine.ts
/** Every rule the detector runs: hand-written local rules plus gitleaks. */
const RULES = [...[
	...PERSONAL_RULES,
	...INTERNATIONAL_RULES,
	...FINANCIAL_RULES,
	...NETWORK_RULES,
	...CREDENTIAL_RULES,
	...PII_RULES
], ...GITLEAKS_AS_RULES];
/**
* The reason a rule fires, when the rule does not state one. A rule that
* validates is explaining a checksum; a labelled rule is explaining its label;
* everything else is a fixed shape or a vendor prefix, which the id's domain
* already says.
*/
function inferReason(rule) {
	if (rule.reason !== void 0) return rule.reason;
	if (rule.anchored === true) return "label";
	if (rule.validate !== void 0) return "checksum";
	const domain = rule.id.split(".")[0];
	if (domain === "key") return "prefix";
	if (domain === "assign" || domain === "bearer") return "context";
	return "shape";
}
const CONFIDENCE_RANK = {
	high: 3,
	medium: 2,
	low: 1
};
/** Runs one table rule against the text and returns its validated hits. */
function runRule(text, rule) {
	const hits = [];
	rule.pattern.lastIndex = 0;
	let match;
	while ((match = rule.pattern.exec(text)) !== null) {
		if (match[0].length === 0) {
			rule.pattern.lastIndex += 1;
			continue;
		}
		let value = (rule.group != null ? match[rule.group] : void 0) ?? match[0];
		let start = match.index + match[0].indexOf(value);
		if (rule.trim === true) {
			const lead = value.length - value.trimStart().length;
			value = value.trim();
			start += lead;
		}
		const end = start + value.length;
		if (value.length === 0) continue;
		if (rule.validate && !rule.validate(value)) continue;
		if (rule.exclude && rule.exclude(value)) continue;
		const confidence = rule.confidenceFor ? rule.confidenceFor(value) : rule.confidence;
		hits.push({
			category: rule.category,
			ruleId: rule.id,
			start,
			end,
			value,
			confidence,
			defaultChecked: rule.defaultChecked && confidence !== "low",
			...rule.anchored === true ? { anchored: true } : {},
			...rule.label !== void 0 ? { label: rule.label } : {},
			reason: inferReason(rule),
			...rule.dictionaryNote !== void 0 ? { dictionaryNote: rule.dictionaryNote } : {},
			...rule.fromDictionary === true ? { fromDictionary: true } : {}
		});
		if (hits.length >= 50) break;
	}
	return hits;
}
const ENTROPY_TOKEN = /[A-Za-z0-9_\-+/=]{32,128}/g;
/** Contexts that make a long token a hash / digest / asset, not a secret. */
const ENTROPY_EXCLUDE_CONTEXTS = [
	"sha256:",
	"md5:",
	"integrity=",
	"data:image/"
];
/** How far before the token the context keywords may sit. */
const ENTROPY_CONTEXT_WINDOW = 32;
/**
* A token can swallow a keyword when `=` belongs to its charset (e.g.
* `integrity=<blob>`); such a token is an attribute value, not a secret.
*/
const ENTROPY_EXCLUDE_TOKEN_PREFIX = /^(?:sha(?:1|224|256|384|512)|md5|integrity)[=:]/i;
const ENTROPY_MIN_BITS_PER_CHAR = 3.5;
const ENTROPY_MIN_CHAR_CLASSES = 3;
const ENTROPY_MAX_HITS = 5;
/** Shannon entropy in bits per character. */
function shannonEntropy(value) {
	const counts = /* @__PURE__ */ new Map();
	for (const ch of value) counts.set(ch, (counts.get(ch) ?? 0) + 1);
	let bits = 0;
	for (const count of counts.values()) {
		const p = count / value.length;
		bits -= p * Math.log2(p);
	}
	return bits;
}
/**
* Character classes counted for the entropy gate: ONLY uppercase, lowercase
* and digits — separators/symbols don't count, so UUIDs (hex + `-`) and
* 40-char git hashes (hex only) stay at ≤ 2 classes and are never flagged.
*/
function alphaDigitClasses(value) {
	let upper = false;
	let lower = false;
	let digit = false;
	for (const ch of value) if (ch >= "A" && ch <= "Z") upper = true;
	else if (ch >= "a" && ch <= "z") lower = true;
	else if (ch >= "0" && ch <= "9") digit = true;
	return Number(upper) + Number(lower) + Number(digit);
}
function precedingContextExcluded(text, start, value) {
	const before = text.slice(Math.max(0, start - ENTROPY_CONTEXT_WINDOW), start).toLowerCase();
	if (ENTROPY_EXCLUDE_CONTEXTS.some((keyword) => before.includes(keyword))) return true;
	return ENTROPY_EXCLUDE_TOKEN_PREFIX.test(value);
}
function scanEntropy(text, mode) {
	const hits = [];
	ENTROPY_TOKEN.lastIndex = 0;
	let match;
	while ((match = ENTROPY_TOKEN.exec(text)) !== null) {
		if (hits.length >= ENTROPY_MAX_HITS) break;
		const value = match[0];
		if (alphaDigitClasses(value) < ENTROPY_MIN_CHAR_CLASSES) continue;
		if (shannonEntropy(value) < ENTROPY_MIN_BITS_PER_CHAR) continue;
		if (precedingContextExcluded(text, match.index, value)) continue;
		hits.push({
			category: "suspicious",
			ruleId: "entropy",
			start: match.index,
			end: match.index + value.length,
			value,
			confidence: "low",
			defaultChecked: mode === "check",
			reason: "entropy"
		});
	}
	return hits;
}
/**
* For overlapping hits keep the winner: higher confidence first, then the
* longer match; the loser is dropped.
*/
function resolveOverlaps(hits) {
	const ranked = [...hits].sort((a, b) => Number(b.anchored === true) - Number(a.anchored === true) || CONFIDENCE_RANK[b.confidence] - CONFIDENCE_RANK[a.confidence] || b.end - b.start - (a.end - a.start) || a.start - b.start);
	const kept = [];
	for (const hit of ranked) if (!kept.some((k) => hit.start < k.end && k.start < hit.end)) kept.push(hit);
	return kept;
}
/**
* Keyword gate: a rule with keywords only runs when the lowercased draft
* contains at least one of them. Computed lazily so drafts that match nothing
* still pay for a single lowercase pass, not one per keyword rule.
*/
function keywordGate(text) {
	let lower = null;
	return (rule) => {
		if (rule.keywords === void 0 || rule.keywords.length === 0) return true;
		if (lower === null) lower = text.toLowerCase();
		return rule.keywords.some((keyword) => lower.includes(keyword));
	};
}
/**
* Longest unbroken non-whitespace run a rule is allowed to look at. Real
* credentials are far shorter; a longer run is a pasted blob (minified code,
* a base64 body, a wall of `x`). Several gitleaks patterns backtrack
* quadratically across such a run — a 512KB blob took nine seconds — so the
* scan view blanks them to spaces.
*
* Blanking keeps the length identical, so every offset a rule reports still
* indexes the real draft; nothing downstream needs to remap.
*/
const MAX_TOKEN_RUN = 2048;
/** The draft as rules see it: over-long runs replaced by equal-length spaces. */
function scanView(text) {
	if (text.length < MAX_TOKEN_RUN) return text;
	let out = null;
	let runStart = -1;
	const blank = (from, to) => {
		if (to - from <= MAX_TOKEN_RUN) return;
		if (out === null) out = text;
		out = out.slice(0, from) + " ".repeat(to - from) + out.slice(to);
	};
	for (let i = 0; i < text.length; i += 1) {
		const code = text.charCodeAt(i);
		if (code === 32 || code === 9 || code === 10 || code === 13 || code === 12288) {
			if (runStart >= 0) {
				blank(runStart, i);
				runStart = -1;
			}
		} else if (runStart < 0) runStart = i;
	}
	if (runStart >= 0) blank(runStart, text.length);
	return out ?? text;
}
/** Scans a draft for sensitive data. Purely local and deterministic. */
function scanDraft(text, options) {
	const hits = [];
	const view = scanView(text);
	const gate = keywordGate(view);
	const dictionaryRules$1 = options.dictionary !== void 0 && options.dictionary.length > 0 ? dictionaryRules(options.dictionary) : [];
	for (const rule of [...RULES, ...dictionaryRules$1]) {
		if (!options.categories[rule.category]) continue;
		if (!gate(rule)) continue;
		hits.push(...runRule(view, rule));
	}
	if (options.categories.suspicious && options.highEntropy !== "off") hits.push(...scanEntropy(view, options.highEntropy));
	const resolved = resolveOverlaps(hits);
	resolved.sort((a, b) => a.start - b.start || a.end - b.end);
	const perCategory = /* @__PURE__ */ new Map();
	const capped = [];
	for (const hit of resolved) {
		const count = perCategory.get(hit.category) ?? 0;
		if (count >= 50) continue;
		perCategory.set(hit.category, count + 1);
		capped.push(hit);
	}
	return capped;
}
/** Longest string leaf worth scanning; longer payloads are blobs. */
const MAX_LEAF_CHARS = 262144;
/** Deepest object nesting walked before giving up (cycles included). */
const MAX_DEPTH = 8;
/** Every string leaf inside `value`, bounded in count, length and depth. */
function stringLeaves(value, limit = 64) {
	const out = [];
	const seen = /* @__PURE__ */ new Set();
	const walk = (node, depth) => {
		if (out.length >= limit || depth > MAX_DEPTH) return;
		if (typeof node === "string") {
			if (node.length > 0 && node.length <= MAX_LEAF_CHARS) out.push(node);
			return;
		}
		if (Array.isArray(node)) {
			for (const item of node) walk(item, depth + 1);
			return;
		}
		if (node === null || typeof node !== "object") return;
		if (seen.has(node)) return;
		seen.add(node);
		for (const item of Object.values(node)) walk(item, depth + 1);
	};
	walk(value, 0);
	return out;
}
/** The step kind for an event, or `undefined` when it carries no user text. */
function kindOf(eventType) {
	switch (eventType) {
		case "user/message": return "user";
		case "tool/call": return "tool-call";
		case "tool/result": return "tool-result";
		case "assistant/message":
		case "assistant/chunk":
		case "assistant/attempt": return "assistant";
		case "system/message": return "system";
		case "request/context":
		case "request/header": return "context";
		default: return;
	}
}
/**
* How a session event maps onto a seam; `undefined` means "not a text seam".
*
* The names are the host's, taken from a real session log: assistant turns
* emit `assistant/message` (the final text) and `assistant/chunk` (streaming
* deltas), tool calls emit `tool/call` (the arguments, which can carry a
* secret the model just read) and `tool/result` (the output). Anything else —
* `step/*`, `turn/*`, `compaction/*` — is bookkeeping with no user text.
*/
function seamOf(eventType) {
	if (eventType === "assistant/message" || eventType === "assistant/chunk") return "llm";
	if (eventType === "assistant/attempt") return "llm";
	if (eventType === "tool/call" || eventType === "tool/result") return "tool";
	if (eventType === "user/message") return "user";
}
/**
* Counts sensitive items in one event payload. Returns `null` when the event
* is not a text seam or carries nothing sensitive — the caller then stores
* nothing, which keeps the retained list small.
*/
/** Tool name from a tool event's payload, when the host included one. */
function toolNameOf(data) {
	if (data === null || typeof data !== "object") return void 0;
	const record = data;
	for (const key of [
		"tool",
		"toolName",
		"name"
	]) {
		const value = record[key];
		if (typeof value === "string" && value.length > 0 && value.length <= 80) return value;
	}
	const call = record.call;
	if (call !== null && typeof call === "object") {
		const nested = call.name;
		if (typeof nested === "string" && nested.length > 0 && nested.length <= 80) return nested;
	}
}
/** Whether a tool result reports a failure. */
function errorOf(data) {
	if (data === null || typeof data !== "object") return false;
	const record = data;
	if (record.error !== void 0 && record.error !== null && record.error !== false) return true;
	if (record.ok === false || record.success === false) return true;
	const status = record.status;
	return typeof status === "string" && /error|fail/i.test(status);
}
function observeEvent(eventType, data, options) {
	const seam = seamOf(eventType);
	if (seam === void 0) return null;
	const kind = kindOf(eventType);
	if (kind === void 0) return null;
	const leaves = stringLeaves(data);
	if (leaves.length === 0) return null;
	const counts = {};
	let total = 0;
	for (const leaf of leaves) for (const hit of scanDraft(leaf, options)) {
		counts[hit.category] = (counts[hit.category] ?? 0) + 1;
		total += 1;
	}
	if (total === 0) return null;
	const tool = toolNameOf(data);
	return {
		seam,
		kind,
		...tool !== void 0 ? { tool } : {},
		...kind === "tool-result" && errorOf(data) ? { error: true } : {},
		counts,
		total,
		fingerprint: textFingerprint(leaves.join("\n"))
	};
}
/** Reads a persisted log, keeping only entries that look like observations. */
function loadPersisted(file) {
	const out = /* @__PURE__ */ new Map();
	const titles = /* @__PURE__ */ new Map();
	try {
		const parsed = JSON.parse(readFileSync(file, "utf8"));
		if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) return {
			observations: out,
			titles
		};
		const file_ = parsed;
		const body = file_.observations !== void 0 ? file_.observations : parsed;
		for (const [sessionId, title] of Object.entries(file_.titles ?? {})) if (typeof title === "string" && title !== "") titles.set(sessionId, title);
		for (const [sessionId, raw] of Object.entries(body)) {
			if (!Array.isArray(raw)) continue;
			const list = raw.filter((item) => item !== null && typeof item === "object" && typeof item.at === "number" && typeof item.seam === "string" && typeof item.total === "number" && item.counts !== null && typeof item.counts === "object");
			if (list.length > 0) out.set(sessionId, list.slice(-200));
		}
	} catch {}
	return {
		observations: out,
		titles
	};
}
/**
* Bounded seam log keyed by an opaque session id.
*
* Observations hold counts, category names and a one-way fingerprint hash —
* never text — so persisting them to disk is safe and lets the data flow
* survive a host restart. Without `file` the log is memory-only (tests).
*/
function createSeamLog(options = {}) {
	const file = options.file;
	const loaded = file === void 0 ? {
		observations: /* @__PURE__ */ new Map(),
		titles: /* @__PURE__ */ new Map()
	} : loadPersisted(file);
	const bySession = loaded.observations;
	const titles = loaded.titles;
	let saveTimer;
	const save = () => {
		if (file === void 0) return;
		try {
			const observations = {};
			for (const [sessionId, list] of bySession) observations[sessionId] = list;
			const persisted = {
				observations,
				titles: Object.fromEntries(titles)
			};
			mkdirSync(dirname(file), { recursive: true });
			writeFileSync(file, JSON.stringify(persisted));
		} catch {}
	};
	const scheduleSave = () => {
		if (file === void 0) return;
		if (saveTimer !== void 0) clearTimeout(saveTimer);
		saveTimer = setTimeout(() => {
			saveTimer = void 0;
			save();
		}, 250);
		saveTimer.unref?.();
	};
	return {
		record(sessionId, observation) {
			const list = bySession.get(sessionId) ?? [];
			list.push(observation);
			if (list.length > 200) list.splice(0, list.length - 200);
			bySession.set(sessionId, list);
			scheduleSave();
		},
		list(sessionId) {
			return bySession.get(sessionId) ?? [];
		},
		clear(sessionId) {
			bySession.delete(sessionId);
			scheduleSave();
		},
		/** Every session the log knows about, for the RPC's meta route. */
		sessions() {
			return [...bySession.keys()];
		},
		/** Remembers the host's summarised title for a session. */
		setTitle(sessionId, title) {
			if (title === "" || titles.get(sessionId) === title) return;
			titles.set(sessionId, title);
			scheduleSave();
		},
		title(sessionId) {
			return titles.get(sessionId);
		},
		/** Session ids with their observation count, newest timestamp and title. */
		summary() {
			return [...bySession.entries()].map(([session, list]) => {
				const title = titles.get(session);
				return {
					session,
					count: list.length,
					lastAt: list.reduce((max, item) => item.at > max ? item.at : max, 0),
					...title !== void 0 ? { title } : {}
				};
			}).sort((a, b) => b.lastAt - a.lastAt);
		}
	};
}
// src/host/routes.ts
/** Route paths; kept exported so the client and tests share one literal. */
const SEAMS_PATH = "/dsh-glassbox/api/seams";
const SEAMS_SESSIONS_PATH = "/dsh-glassbox/api/seams/sessions";
const UPDATE_PATH = "/dsh-glassbox/api/update";
const UPDATE_PROGRESS_PATH = "/dsh-glassbox/api/update/progress";
const UPDATE_APPLY_PATH = "/dsh-glassbox/api/update/apply";
const INFO_PATH = "/dsh-glassbox/api/info";
/** Loopback hostnames a browser can legitimately use. */
const LOOPBACK = /* @__PURE__ */ new Set([
	"localhost",
	"127.0.0.1",
	"[::1]",
	"::1"
]);
/**
* Schemes the desktop app serves its own UI from.
*
* The Electron shell loads the app over a custom protocol (`dsh-app://app`)
* rather than over http on loopback, so its requests carry no loopback `Host`
* and would fail a pure loopback fence — which is exactly what happened: every
* call returned 403 in the desktop app and the flow view stayed empty while the
* same build worked in the browser. A custom scheme can only be registered by
* the shell process itself, so accepting it is as narrow as accepting loopback.
*/
const SHELL_SCHEMES = /* @__PURE__ */ new Set(["dsh-app:"]);
/** Hostname part of an authority, lowercased. */
function hostnameOf(authority) {
	if (authority.startsWith("[")) {
		const end = authority.indexOf("]");
		return end < 0 ? authority.toLowerCase() : authority.slice(0, end + 1).toLowerCase();
	}
	return authority.split(":")[0].toLowerCase();
}
/** Header value as a single string. */
function headerOf(request, name) {
	const raw = request.headers[name] ?? request.headers[name.toLowerCase()];
	return Array.isArray(raw) ? raw[0] : raw;
}
/** Whether the Origin names the desktop shell's own protocol. */
function originIsShell(request) {
	const origin = headerOf(request, "origin");
	if (origin === void 0) return false;
	try {
		return SHELL_SCHEMES.has(new URL(origin).protocol);
	} catch {
		return false;
	}
}
/**
* Whether the request was forwarded by the desktop shell.
*
* The shell serves its page from `dsh-app://app` and proxies every other path
* to the host listener. Before forwarding it deletes `origin`, `cookie` and
* `sec-fetch-site`; Node's `fetch` then sets `Host` from the target URL (the
* loopback listener) and attaches its own session cookie. A request with **no
* Origin and a loopback Host** is therefore the shell's proxy: a browser always
* sends Origin for a cross-origin call, and the shell is the only caller that
* reaches the listener from inside the app without one.
*
* A rebound or cross-site page still arrives with its own Origin (or a foreign
* Host), which the checks in {@link hostAllowed} reject.
*/
function forwardedByShell(request) {
	const origin = headerOf(request, "origin");
	if (origin !== void 0 && origin !== "") return false;
	const host = headerOf(request, "host");
	if (host === void 0 || host === "") return false;
	return LOOPBACK.has(hostnameOf(host));
}
/**
* Whether the request comes from somewhere this machine trusts.
*
* Three shapes are legitimate: a page served over loopback (the browser
* build), the shell's own `dsh-app://` origin, and a request the shell already
* forwarded (no Origin, no Host). Anything else — a rebound page carrying the
* attacker's domain, or a cross-site origin — is refused.
*/
function hostAllowed(request) {
	if (originIsShell(request)) return true;
	if (forwardedByShell(request)) return true;
	const host = headerOf(request, "host");
	if (host === void 0) return false;
	return LOOPBACK.has(hostnameOf(host));
}
/**
* Whether a present Origin matches Host; an absent Origin passes.
*
* The shell's origin matches by scheme rather than by host: `dsh-app://app`
* has no loopback authority to compare against.
*/
function originAllowed(request) {
	const origin = headerOf(request, "origin");
	if (origin === void 0) return true;
	if (origin === "null") return false;
	if (originIsShell(request)) return true;
	const host = headerOf(request, "host");
	if (host === void 0) return false;
	try {
		return hostnameOf(new URL(origin).host) === hostnameOf(host);
	} catch {
		return false;
	}
}
/** Writes one JSON response with the no-store caching policy. */
function json(res, status, body) {
	res.statusCode = status;
	res.setHeader("content-type", "application/json; charset=utf-8");
	res.setHeader("cache-control", "no-store");
	res.end(JSON.stringify(body));
}
/**
* The pure request→response function. Every branch is testable as plain
* values: method, fence, session id, payload.
*/
function handleSeams(request, source) {
	if ((request.method ?? "GET").toUpperCase() !== "GET") return {
		status: 405,
		body: { error: "method_not_allowed" }
	};
	if (!hostAllowed(request) || !originAllowed(request)) return {
		status: 403,
		body: { error: "forbidden" }
	};
	let sessionId = null;
	try {
		sessionId = new URL(request.url ?? "/dsh-glassbox/api/seams", "http://localhost").searchParams.get("session");
	} catch {
		return {
			status: 400,
			body: { error: "bad_request" }
		};
	}
	if (sessionId === null || sessionId === "") return {
		status: 400,
		body: { error: "session_required" }
	};
	if (source.list(sessionId).length === 0) source.ensure?.(sessionId);
	return {
		status: 200,
		body: {
			session: sessionId,
			observations: source.list(sessionId)
		}
	};
}
/**
* Every session that has observations, newest first.
*
* The data-flow page needs this to show history after a restart without the
* user first opening that chat: replayed sessions are included because
* `ensureAll` fills the log from the session registry before listing.
*/
function handleSeamSessions(request, source) {
	if ((request.method ?? "GET").toUpperCase() !== "GET") return {
		status: 405,
		body: { error: "method_not_allowed" }
	};
	if (!hostAllowed(request) || !originAllowed(request)) return {
		status: 403,
		body: { error: "forbidden" }
	};
	source.ensureAll?.();
	return {
		status: 200,
		body: { sessions: source.summary?.() ?? [] }
	};
}
function handleInfo(request, api) {
	if ((request.method ?? "GET").toUpperCase() !== "GET") return {
		status: 405,
		body: { error: "method_not_allowed" }
	};
	if (!hostAllowed(request) || !originAllowed(request)) return {
		status: 403,
		body: { error: "forbidden" }
	};
	return {
		status: 200,
		body: api.info()
	};
}
function handleUpdate(request, api) {
	const method = (request.method ?? "GET").toUpperCase();
	if (!hostAllowed(request) || !originAllowed(request)) return {
		status: 403,
		body: { error: "forbidden" }
	};
	let path;
	let force = false;
	try {
		const url = new URL(request.url ?? "/", "http://localhost");
		path = url.pathname;
		force = url.searchParams.get("force") === "1";
	} catch {
		return {
			status: 400,
			body: { error: "bad_request" }
		};
	}
	if (path === "/dsh-glassbox/api/update") {
		if (method !== "GET") return {
			status: 405,
			body: { error: "method_not_allowed" }
		};
		return Promise.resolve(api.check(force)).then((info) => ({
			status: 200,
			body: info
		}));
	}
	if (path === "/dsh-glassbox/api/update/progress") {
		if (method !== "GET") return {
			status: 405,
			body: { error: "method_not_allowed" }
		};
		return {
			status: 200,
			body: api.progress()
		};
	}
	if (path === "/dsh-glassbox/api/update/apply") {
		if (method !== "POST") return {
			status: 405,
			body: { error: "method_not_allowed" }
		};
		Promise.resolve(api.apply()).catch(() => {});
		return {
			status: 202,
			body: { started: true }
		};
	}
	return {
		status: 404,
		body: { error: "not_found" }
	};
}
/**
* The host adapter: registers one exact GET route and returns its disposer.
*
* The caller owns the effect. Registration used to create its own effect here,
* which meant a fiber restart could re-register before the old disposer ran;
* returning the disposer keeps the whole host half inside one effect.
*/
function registerSeamsRoute(host, source) {
	const handler = (req, res) => {
		const { status, body } = handleSeams(req, source);
		json(res, status, body);
	};
	return host.webServer.register({
		kind: "exact",
		path: SEAMS_PATH,
		auth: "anonymous",
		handler
	});
}
/** Registers the diagnostics info route. */
function registerInfoRoute(host, api) {
	const handler = (req, res) => {
		const { status, body } = handleInfo(req, api);
		json(res, status, body);
	};
	return host.webServer.register({
		kind: "exact",
		path: INFO_PATH,
		auth: "anonymous",
		handler
	});
}
/** Registers the session-summary route beside the seams read route. */
function registerSeamSessionsRoute(host, source) {
	const handler = (req, res) => {
		const { status, body } = handleSeamSessions(req, source);
		json(res, status, body);
	};
	return host.webServer.register({
		kind: "exact",
		path: SEAMS_SESSIONS_PATH,
		auth: "anonymous",
		handler
	});
}
/** Registers the three update routes; returns one disposer for all of them. */
function registerUpdateRoutes(host, api) {
	const make = (path) => async (req, res) => {
		try {
			const { status, body } = await handleUpdate(req, api);
			json(res, status, body);
		} catch (error) {
			json(res, 500, {
				error: "internal",
				message: error instanceof Error ? error.message : String(error)
			});
		}
	};
	const disposers = [
		host.webServer.register({
			kind: "exact",
			path: UPDATE_PATH,
			auth: "anonymous",
			handler: make(UPDATE_PATH)
		}),
		host.webServer.register({
			kind: "exact",
			path: UPDATE_PROGRESS_PATH,
			auth: "anonymous",
			handler: make(UPDATE_PROGRESS_PATH)
		}),
		host.webServer.register({
			kind: "exact",
			path: UPDATE_APPLY_PATH,
			auth: "anonymous",
			handler: make(UPDATE_APPLY_PATH)
		})
	];
	return () => {
		for (const dispose of disposers) dispose();
	};
}
// src/host/update.ts
/**
* Self-update for dsh-glassbox.
*
* The plugin marketplace refreshes its catalogue on a nightly schedule, so a
* release can sit invisible for a day. This module talks to npm directly
* instead: one read of `registry.npmjs.org/dsh-glassbox/latest` answers "is
* there a newer version", and one `dsh plugin add` installs it into the very
* profile this copy was loaded from.
*
* ## Where the profile comes from
*
* A host half loaded from `<profile>/node_modules/dsh-glassbox/lib/index.js`
* knows its own profile by walking up its module URL — no environment variable,
* no guessing. A development link (`link:D:/...`) does not look like a profile,
* so the profile name falls back to `DSH_PROFILE`, then to `desktop`.
*
* ## Progress
*
* The tarball is streamed for real while the update runs, so the percentage and
* the transfer rate shown in the UI are measured, not simulated. The install
* step itself cannot report progress (pnpm prints nothing usable), so it gets a
* slow time-based ticker capped below the verify stage.
*/
/** npm package name; also the id the host serves. */
const PACKAGE = "dsh-glassbox";
const REGISTRY = "https://registry.npmjs.org";
const CACHE_MS = 6e5;
let progress = {
	running: false,
	stage: "idle",
	percent: 0,
	message: ""
};
let cache;
let inflight;
function getUpdateProgress() {
	return progress;
}
function setProgress(patch) {
	progress = {
		...progress,
		...patch
	};
}
/** Reads this package's version from the manifest next to `lib/`. */
function currentVersion() {
	if (process.env.DSH_GLASSBOX_FAKE_CURRENT) return process.env.DSH_GLASSBOX_FAKE_CURRENT;
	try {
		const here = path.dirname(fileURLToPath(import.meta.url));
		const manifest = path.join(here, "..", "package.json");
		const read = JSON.parse(readFileSync(manifest, "utf8"));
		return typeof read.version === "string" ? read.version : "0.0.0";
	} catch {
		return "0.0.0";
	}
}
/** The profile this copy was loaded from, or `undefined` outside a profile. */
function profileFromModuleUrl(moduleUrl = import.meta.url) {
	let dir;
	try {
		dir = path.dirname(fileURLToPath(moduleUrl));
	} catch {
		return;
	}
	const parts = dir.split(/[\\/]/);
	const at = parts.lastIndexOf("node_modules");
	if (at < 1) return void 0;
	if (parts[at + 1] !== PACKAGE) return void 0;
	const profile = parts[at - 1];
	return profile === void 0 || profile === "" ? void 0 : profile;
}
/** Whether this copy lives in a real profile's node_modules. */
function installKind(moduleUrl = import.meta.url) {
	return profileFromModuleUrl(moduleUrl) === void 0 ? "local" : "npm";
}
/** The profile name to update: the loaded one, else the environment, else desktop. */
function profileName(moduleUrl = import.meta.url) {
	return profileFromModuleUrl(moduleUrl) ?? process.env.DSH_PROFILE ?? "desktop";
}
/** Numeric compare of dotted versions; a prerelease sorts below its release. */
function compareVersions(a, b) {
	const split = (value) => {
		const dash = value.indexOf("-");
		return {
			nums: (dash < 0 ? value : value.slice(0, dash)).split(".").map((part) => /^\d+$/.test(part) ? Number(part) : 0),
			pre: dash < 0 ? "" : value.slice(dash + 1)
		};
	};
	const left = split(a);
	const right = split(b);
	for (let index = 0; index < Math.max(left.nums.length, right.nums.length); index += 1) {
		const diff = (left.nums[index] ?? 0) - (right.nums[index] ?? 0);
		if (diff !== 0) return diff;
	}
	if (left.pre === right.pre) return 0;
	if (left.pre === "") return 1;
	if (right.pre === "") return -1;
	return left.pre < right.pre ? -1 : 1;
}
function isNewer(latest, current) {
	return compareVersions(latest, current) > 0;
}
/** Reads the `latest` dist-tag manifest; throws on a network or shape error. */
async function fetchLatest(signal) {
	const response = await fetch(`${REGISTRY}/${PACKAGE}/latest`, {
		headers: { accept: "application/json" },
		...signal === void 0 ? {} : { signal }
	});
	if (!response.ok) throw new Error(`registry HTTP ${response.status}`);
	const body = await response.json();
	const version = typeof body.version === "string" ? body.version : void 0;
	if (version === void 0) throw new Error("registry returned no version");
	let publishedAt;
	try {
		const full = await fetch(`${REGISTRY}/${PACKAGE}`, { headers: { accept: "application/json" } });
		if (full.ok) publishedAt = (await full.json()).time?.[version];
	} catch {}
	return {
		version,
		...publishedAt === void 0 ? {} : { publishedAt }
	};
}
/** Runs one real check, deduplicating concurrent callers. */
function refresh() {
	if (inflight !== void 0) return inflight;
	const current = currentVersion();
	const now = Date.now();
	inflight = (async () => {
		const info = {
			current,
			latest: current,
			hasUpdate: false,
			checkedAt: new Date(now).toISOString(),
			installKind: installKind()
		};
		try {
			const latest = await fetchLatest();
			if (latest.version !== void 0) {
				info.latest = latest.version;
				info.hasUpdate = isNewer(latest.version, current);
				if (latest.publishedAt !== void 0) info.publishedAt = latest.publishedAt;
			}
		} catch (error) {
			info.reason = error instanceof Error ? error.message : String(error);
		}
		cache = {
			at: now,
			info
		};
		return info;
	})().finally(() => {
		inflight = void 0;
	});
	return inflight;
}
/**
* Check npm for a newer release.
*
* Without `force` the answer is cached for ten minutes and a slow network is
* allowed to answer `pending` after `waitMs` — a status poll must not hang on
* the registry. `force` (the About panel's button) waits for the real answer.
*/
async function checkForUpdate(options = {}) {
	const current = currentVersion();
	const now = Date.now();
	if (options.force !== true && cache !== void 0 && now - cache.at < CACHE_MS) return cache.info;
	const task = refresh();
	if (options.force === true) return task;
	const waitMs = options.waitMs ?? 600;
	if (waitMs <= 0) return {
		current,
		latest: current,
		hasUpdate: false,
		checkedAt: new Date(now).toISOString(),
		installKind: installKind(),
		pending: true
	};
	let timer;
	const placeholder = new Promise((resolve) => {
		timer = setTimeout(() => {
			resolve({
				current,
				latest: current,
				hasUpdate: false,
				checkedAt: new Date(now).toISOString(),
				installKind: installKind(),
				pending: true
			});
		}, waitMs);
		timer.unref?.();
	});
	try {
		return await Promise.race([task, placeholder]);
	} finally {
		if (timer !== void 0) clearTimeout(timer);
	}
}
/** Advances the percentage on a timer while a step cannot report progress. */
function ticker(cap, step = 2, everyMs = 700) {
	const timer = setInterval(() => {
		if (progress.percent < cap) setProgress({ percent: Math.min(cap, progress.percent + step) });
	}, everyMs);
	timer.unref?.();
	return () => clearInterval(timer);
}
/** Where the dsh CLI lives, for the desktop app and for a plain install. */
function dshCandidates(execPath = process.execPath) {
	const out = [];
	const exeDir = path.dirname(execPath);
	out.push(path.join(exeDir, "resources", "runtime", "cli", "bin", "dsh.cmd"));
	out.push(path.join(exeDir, "resources", "runtime", "cli", "bin", "dsh"));
	if (process.env.DSH_CLI !== void 0) out.push(process.env.DSH_CLI);
	out.push(path.join(exeDir, "dsh.cmd"));
	out.push(path.join(exeDir, "dsh"));
	return out;
}
function findDshCli(execPath = process.execPath) {
	return dshCandidates(execPath).find((candidate) => existsSync(candidate));
}
/** Streams the release tarball so the UI can show real percent and rate. */
async function downloadTarball(version, onBytes) {
	const response = await fetch(`${REGISTRY}/${PACKAGE}/-/${PACKAGE}-${version}.tgz`, { headers: { accept: "application/octet-stream" } });
	if (!response.ok || response.body === null) throw new Error(`tarball HTTP ${response.status}`);
	const total = Number(response.headers.get("content-length") ?? "0");
	const dir = path.join(tmpdir(), `dsh-glassbox-${version}`);
	await mkdir(dir, { recursive: true });
	const file = path.join(dir, `${PACKAGE}-${version}.tgz`);
	const chunks = [];
	let received = 0;
	const reader = response.body.getReader();
	for (;;) {
		const { done, value } = await reader.read();
		if (done) break;
		if (value !== void 0) {
			chunks.push(value);
			received += value.byteLength;
			onBytes(received, total);
		}
	}
	await writeFile(file, Buffer.concat(chunks.map((chunk) => Buffer.from(chunk))));
	return file;
}
/** Runs the dsh CLI plugin add for one profile, resolving with its exit code. */
function runPluginAdd(cli, profile, version) {
	return new Promise((resolve) => {
		const child = spawn(cli, [
			"plugin",
			"--profile",
			profile,
			"add",
			`${PACKAGE}@${version}`
		], {
			shell: process.platform === "win32",
			windowsHide: true
		});
		let output = "";
		const collect = (chunk) => {
			output = (output + chunk.toString("utf8")).slice(-4e3);
		};
		child.stdout?.on("data", collect);
		child.stderr?.on("data", collect);
		const timer = setTimeout(() => {
			try {
				child.kill();
			} catch {}
		}, 6e5);
		timer.unref?.();
		child.on("error", (error) => {
			clearTimeout(timer);
			resolve({
				code: -1,
				output: String(error)
			});
		});
		child.on("close", (code) => {
			clearTimeout(timer);
			resolve({
				code: code ?? -1,
				output
			});
		});
	});
}
/**
* Install the newer version into this copy's own profile.
*
* Three stages the UI can show: the tarball download (measured), the plugin
* add (ticker), and the verification that the manifest on disk now carries the
* new version.
*/
async function applyUpdate(info) {
	const finish = (result) => {
		setProgress({
			running: false,
			stage: result.ok ? result.restart === true ? "restart" : "done" : "failed",
			percent: result.ok ? 100 : progress.percent,
			message: result.message,
			finishedAt: (/* @__PURE__ */ new Date()).toISOString(),
			result
		});
		return result;
	};
	if (!info.hasUpdate) {
		setProgress({
			running: false,
			stage: "done",
			percent: 100,
			message: `已是最新版本 ${info.current}`
		});
		return {
			ok: true,
			message: `已是最新版本 ${info.current}`
		};
	}
	setProgress({
		running: true,
		stage: "prepare",
		percent: 2,
		message: `准备更新到 ${info.latest}…`,
		startedAt: (/* @__PURE__ */ new Date()).toISOString()
	});
	setProgress({
		bytesPerSecond: void 0,
		finishedAt: void 0,
		result: void 0
	});
	setProgress({
		stage: "download",
		percent: 4,
		message: `正在下载 ${info.latest}…`
	});
	const startedAt = Date.now();
	let downloaded;
	try {
		downloaded = await downloadTarball(info.latest, (received, total) => {
			const elapsed = Math.max(.2, (Date.now() - startedAt) / 1e3);
			const ratio = total > 0 ? received / total : 0;
			setProgress({
				stage: "download",
				percent: Math.min(70, 4 + ratio * 66),
				bytesPerSecond: Math.round(received / elapsed),
				message: `正在下载 ${info.latest}…`
			});
		});
	} catch (error) {
		setProgress({
			stage: "download",
			percent: 40,
			message: "下载进度不可用，继续安装…"
		});
	}
	const profile = profileName();
	const cli = findDshCli();
	setProgress({
		stage: "install",
		percent: 72,
		message: `正在安装 ${PACKAGE}@${info.latest} 到 profile "${profile}"…`
	});
	if (cli === void 0) {
		if (downloaded !== void 0) await rm(path.dirname(downloaded), {
			recursive: true,
			force: true
		}).catch(() => {});
		return finish({
			ok: false,
			message: `找不到 dsh 命令，无法自动更新。请手动执行：dsh plugin --profile ${profile} add ${PACKAGE}@${info.latest}`,
			command: `dsh plugin --profile ${profile} add ${PACKAGE}@${info.latest}`
		});
	}
	const stopTicker = ticker(90, 1, 400);
	let result = await runPluginAdd(cli, profile, info.latest);
	for (let attempt = 1; attempt <= 2 && result.code !== 0; attempt += 1) {
		setProgress({
			stage: "install",
			percent: Math.max(progress.percent, 82),
			message: `安装被占用，正在重试（${attempt}/2）…`
		});
		await new Promise((resolve) => setTimeout(resolve, 1500 * attempt));
		result = await runPluginAdd(cli, profile, info.latest);
	}
	stopTicker();
	setProgress({
		stage: "install",
		percent: 90,
		message: "安装完成，准备校验…"
	});
	if (downloaded !== void 0) await rm(path.dirname(downloaded), {
		recursive: true,
		force: true
	}).catch(() => {});
	if (result.code !== 0) {
		const detail = result.output.trim().slice(-400);
		return finish({
			ok: false,
			message: `更新失败${detail === "" ? "" : `：${detail}`}。可手动执行：dsh plugin --profile ${profile} add ${PACKAGE}@${info.latest}`,
			command: `dsh plugin --profile ${profile} add ${PACKAGE}@${info.latest}`
		});
	}
	setProgress({
		stage: "verify",
		percent: 96,
		message: "正在校验安装结果…"
	});
	const onDisk = readInstalledVersion(profile);
	cache = void 0;
	if (onDisk !== void 0 && onDisk !== info.latest) return finish({
		ok: false,
		message: `安装完成，但磁盘上的版本是 ${onDisk}（期望 ${info.latest}），请手动确认。`,
		command: `dsh plugin --profile ${profile} add ${PACKAGE}@${info.latest}`
	});
	return finish({
		ok: true,
		message: `已更新到 ${info.latest}，正在重启插件…`,
		restart: true
	});
}
/**
* Reads the version of the copy now on disk.
*
* This is the verification the About panel promises: the update is only
* reported as done when the profile's own manifest says so.
*/
function readInstalledVersion(profile = profileName()) {
	const moduleUrl = import.meta.url;
	const manifest = profileFromModuleUrl(moduleUrl) === void 0 ? path.join(path.dirname(fileURLToPath(moduleUrl)), "..", "package.json") : path.join(path.dirname(path.dirname(path.dirname(fileURLToPath(moduleUrl)))), "package.json");
	try {
		const read = JSON.parse(readFileSync(manifest, "utf8"));
		return typeof read.version === "string" ? read.version : void 0;
	} catch {
		return;
	}
}
/**
* Reads the DSH version from the runtime this plugin is loaded into.
*
* The host does not expose its own version to plugins, so this walks up from
* the plugin's module URL to the profile's `node_modules/@deepseek-ai/dsh`
* manifest. A development link has no such manifest, so the field is absent.
*/
function readDshVersion(moduleUrl = import.meta.url) {
	if (profileFromModuleUrl(moduleUrl) === void 0) return void 0;
	let dir;
	try {
		dir = path.dirname(fileURLToPath(moduleUrl));
	} catch {
		return;
	}
	const modules = path.dirname(path.dirname(dir));
	const candidates = [
		path.join(modules, "@deepseek-ai", "dsh", "package.json"),
		path.join(modules, "@deepseek-ai", "dsh-web-app", "package.json"),
		path.join(modules, "@deepseek-ai", "dsh-base", "package.json")
	];
	const exeDir = path.dirname(process.execPath);
	for (const root of [path.join(exeDir, "resources"), path.join(exeDir, "..", "resources")]) {
		candidates.push(path.join(root, "app.asar", "dsh", "node_modules", "@deepseek-ai", "dsh", "package.json"));
		candidates.push(path.join(root, "app.asar.unpacked", "dsh", "node_modules", "@deepseek-ai", "dsh", "package.json"));
	}
	for (const candidate of candidates) try {
		const read = JSON.parse(readFileSync(candidate, "utf8"));
		if (typeof read.version === "string" && read.version !== "") return read.version;
	} catch {}
}
function diagnosticsInfo() {
	return {
		version: currentVersion(),
		profile: profileName(),
		installKind: installKind(),
		platform: process.platform,
		arch: process.arch,
		node: process.version.replace(/^v/, ""),
		dshVersion: readDshVersion()
	};
}
// src/client/store/settings.ts
/** Everything on, placeholder style, persist records. */
const DEFAULT_SETTINGS = {
	enabled: true,
	/** Host-half seam observation (counts only, never text). */
	hostObserve: true,
	categories: {
		phone: true,
		idcard: true,
		bankcard: true,
		crypto: true,
		dictionary: true,
		email: true,
		network: true,
		identity: true,
		apikey: true,
		secret: true,
		pem: true,
		dsn: true,
		suspicious: true
	},
	style: "placeholder",
	numberPlaceholders: true,
	highEntropy: "hint",
	records: "persist"
};
// src/index.ts
/**
* Host half of dsh-glassbox.
*
* The plugin's centre of gravity is the browser half (composer draft + local
* storage). The host half exists for one reason: the composer cannot see the
* seams the draft never touched — tool results and model traffic. This half
* watches the session event stream, counts sensitive items per seam, and
* serves the counts over one loopback read route. It never rewrites anything.
*
* Everything is soft-injected: a deployment without `webServer` still loads
* (the observation simply has no reader), and the plugin unloads clean.
*/
/**
* The plugin's Cordis name.
*
* Cordis labels a fiber with the entry module's exported `name` and falls back
* to `'root'` without one (`registry.ts`, `get name()`). A tool that watches
* plugin lifecycle by name — dshq's probe is one — cannot find a fiber called
* `root`, so the plugin looks like it never loaded. Every DSH plugin needs this.
*/
const name = "dsh-glassbox";
/**
* Cordis resolves a service off `ctx` only when the plugin declared it. The web
* server serves the counts and `sessions` provides the log to replay; a
* deployment without either still loads, because every use below is guarded.
*/
const inject = ["webServer", "sessions"];
/**
* Where the seam log persists across host restarts.
*
* `DSH_GLASSBOX_SEAMS` wins, then `DSH_HOME`, then `~/.dsh`. Tests run with
* `VITEST` set and stay memory-only so they never touch the real home.
*/
function seamLogFile() {
	if (process.env.VITEST !== void 0) return void 0;
	const explicit = process.env.DSH_GLASSBOX_SEAMS?.trim();
	if (explicit !== void 0 && explicit !== "") return explicit;
	const home = process.env.DSH_HOME?.trim();
	const base = home !== void 0 && home !== "" ? home : join(homedir(), ".dsh");
	return join(base, "dsh-glassbox-seams.json");
}
/** Host-side observation is opt-out by leaving the settings default alone. */
const HOST_OPTIONS = {
	categories: DEFAULT_SETTINGS.categories,
	highEntropy: "hint"
};
function apply(ctx) {
	ctx.effect?.(() => {
		const seams = createSeamLog(seamLogFile() === void 0 ? {} : { file: seamLogFile() });
		const disposers = [];
		const turns = /* @__PURE__ */ new Map();
		/** Folds one event into the log. Shared by the live feed and the replay. */
		const ingest = (sessionId, event) => {
			if (event.type === "session/title") {
				const data = event.data;
				if (typeof data?.title === "string" && data.title !== "") seams.setTitle(sessionId, data.title);
				return;
			}
			if (event.type === "turn/start") {
				turns.set(sessionId, (turns.get(sessionId) ?? 0) + 1);
				return;
			}
			const observed = observeEvent(event.type, event.data, HOST_OPTIONS);
			if (observed === null) return;
			const observation = {
				at: event.time ?? Date.now(),
				seam: observed.seam,
				kind: observed.kind,
				...turns.get(sessionId) !== void 0 ? { turn: turns.get(sessionId) } : {},
				...observed.tool !== void 0 ? { tool: observed.tool } : {},
				...observed.error === true ? { error: true } : {},
				counts: observed.counts,
				total: observed.total,
				...observed.fingerprint !== void 0 ? { fingerprint: observed.fingerprint } : {}
			};
			seams.record(sessionId, observation);
		};
		/** Replays a session's existing log, so history predating this load shows. */
		const replay = (session) => {
			const events = session.snapshotEvents?.() ?? session.events ?? [];
			for (const event of events.slice(-2e3)) try {
				ingest(session.header.id, event);
			} catch (error) {
				ctx.logger?.warn(`dsh-glassbox: seam replay failed: ${String(error)}`);
			}
		};
		/**
		* Replays one session on demand.
		*
		* Both load-time hooks are too early: `ctx.sessions.list()` is empty while
		* the plugin's effect runs, and `ctx.inject` fires immediately when the
		* service already exists — with the same empty registry. By the time a
		* client asks about a session, that session is registered, so the replay
		* hangs off the read instead.
		*/
		const ensure = (sessionId) => {
			try {
				const session = (ctx.sessions ?? ctx.get?.("sessions"))?.list().find((candidate) => candidate.header.id === sessionId);
				if (session !== void 0) replay(session);
			} catch (error) {
				ctx.logger?.warn(`dsh-glassbox: session replay failed: ${String(error)}`);
			}
		};
		/** Replays every registered session that the log has nothing for yet. */
		const ensureAll = () => {
			try {
				const registry = ctx.sessions ?? ctx.get?.("sessions");
				for (const session of registry?.list() ?? []) {
					const id = session?.header?.id;
					if (id === void 0 || seams.list(id).length > 0) continue;
					replay(session);
				}
			} catch (error) {
				ctx.logger?.warn(`dsh-glassbox: session replay failed: ${String(error)}`);
			}
		};
		if (ctx.on !== void 0) disposers.push(ctx.on("session/event", (session, event) => {
			try {
				ingest(session.header.id, event);
			} catch (error) {
				ctx.logger?.warn(`dsh-glassbox: seam observation failed: ${String(error)}`);
			}
		}));
		if (ctx.webServer !== void 0) {
			const webServer = ctx.webServer;
			const source = {
				list: seams.list,
				ensure,
				ensureAll,
				summary: seams.summary,
				title: seams.title
			};
			disposers.push(registerSeamsRoute({ webServer }, source));
			disposers.push(registerSeamSessionsRoute({ webServer }, source));
			disposers.push(registerInfoRoute({ webServer }, { info: diagnosticsInfo }));
			disposers.push(registerUpdateRoutes({ webServer }, {
				check: (force) => checkForUpdate({ force }),
				progress: () => getUpdateProgress(),
				apply: async () => {
					return applyUpdate(await checkForUpdate({ force: true }));
				}
			}));
		}
		return () => {
			for (const dispose of disposers) dispose();
		};
	}, "dsh-glassbox: host half");
}
export { apply, inject, name, scanDraft };

//# sourceMappingURL=index.js.map