import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { dirname } from "node:path";

// Keeps sessions in memory and in one local JSON file. Good enough for a demo, not for real patient data.
export async function openStore(file) {
  let sessions = [];
  try {
    sessions = JSON.parse(await readFile(file, "utf8"));
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }

  let queue = Promise.resolve();
  return {
    sessions,
    save() {
      const result = queue.then(async () => {
        await mkdir(dirname(file), { recursive: true });
        await writeFile(`${file}.tmp`, JSON.stringify(sessions, null, 2));
        await rename(`${file}.tmp`, file);
      });
      queue = result.catch(() => {});
      return result;
    },
  };
}
