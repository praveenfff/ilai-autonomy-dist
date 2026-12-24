// Autonomy's extension entry: makes the Extension Wire v2 key (<ILAI_EXT_STATE>/ext.key) before starting the bundled
// service, then hands the kit to main.mjs as before.
//
// The bundled controller reads ext.key on every request (as the Extension Wire v2 face does) but never creates it: on a
// device where Autonomy is already set up, the not-set-up stand-in (which would create it through the kit's serve())
// never runs. Without the key, Ilai's requests are refused as unauthorized — including the supervisor's hello probe.
// The manifest no longer declares service.legacy: the extension socket is Extension Wire v2 only, so Ilai must send v2
// requests with ext.key, not flat requests with operator.key.
import { randomBytes, randomUUID } from "node:crypto";
import {
	chmodSync,
	closeSync,
	constants,
	fstatSync,
	lstatSync,
	mkdirSync,
	openSync,
	readFileSync,
	renameSync,
	rmSync,
	writeSync,
} from "node:fs";
import { join } from "node:path";

const KEY = /^[0-9a-f]{64}$/;
const FILE = "ext.key";
const mine = (uid) => process.getuid === undefined || uid === process.getuid();

/** The key, made if there is none: the folder 0700 and the file 0600 (a key that is not safe to use is replaced). */
function ensureKey(dir) {
	mkdirSync(dir, { recursive: true, mode: 0o700 });
	const info = lstatSync(dir);
	if (!info.isDirectory() || !mine(info.uid)) throw new Error("The extension's folder is not a folder of this user");
	chmodSync(dir, 0o700);
	const file = join(dir, FILE);
	try {
		const fd = openSync(file, constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK);
		try {
			const stat = fstatSync(fd);
			if (stat.isFile() && (stat.mode & 0o077) === 0 && mine(stat.uid)) {
				const text = readFileSync(fd, "utf8").trim();
				if (KEY.test(text)) return text;
			}
		} finally {
			closeSync(fd);
		}
	} catch {}
	const key = randomBytes(32).toString("hex");
	const staged = join(dir, `.${FILE}.${randomUUID()}.tmp`);
	try {
		const fd = openSync(staged, "wx", 0o600);
		try {
			writeSync(fd, `${key}\n`);
		} finally {
			closeSync(fd);
		}
		// (a rename puts the new file where the old one, or a link, was; it never writes through either)
		renameSync(staged, file);
	} catch (error) {
		rmSync(staged, { force: true });
		throw error;
	}
	return key;
}

export default async function (kit) {
	const dir = process.env.ILAI_EXT_STATE;
	if (dir) ensureKey(dir);
	const { default: start } = await import("./main.mjs");
	return start(kit);
}
