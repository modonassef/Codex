import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { dirname } from "node:path";

// Keeps approved notes in one local JSON file. Good enough for a demo, not for real client data.
export function createStore(file) {
  let queue = Promise.resolve();

  async function read() {
    try {
      return JSON.parse(await readFile(file, "utf8"));
    } catch (error) {
      if (error.code === "ENOENT") return [];
      throw error;
    }
  }

  function change(update) {
    const result = queue.then(async () => {
      const notes = update(await read());
      await mkdir(dirname(file), { recursive: true });
      await writeFile(`${file}.tmp`, JSON.stringify(notes, null, 2));
      await rename(`${file}.tmp`, file);
    });
    queue = result.catch(() => {});
    return result;
  }

  return {
    list: () => queue.then(read),
    add: (note) => change((notes) => [note, ...notes]),
    remove: (id) => change((notes) => notes.filter((note) => note.id !== id)),
  };
}
