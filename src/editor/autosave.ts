/** All writes go through one queue, so that they finish in order. */
let queue: Promise<unknown> = Promise.resolve();

/** Resolves when all writes that started before this call are done. */
export function savesDone(): Promise<unknown> {
  return queue;
}

export type SaveStatus = "saved" | "saving" | "failed";

/** Saves the newest value after a short pause, or immediately with flush(). */
export function createAutosave<T>(
  write: (value: T) => Promise<unknown>,
  onStatus: (status: SaveStatus) => void,
  delay = 500,
) {
  let pending: { value: T } | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;

  function flush(): Promise<unknown> {
    clearTimeout(timer);
    if (!pending) return queue;
    const job = pending;
    pending = undefined;

    queue = queue
      .then(() => write(job.value))
      .then(
        () => {
          if (!pending) onStatus("saved");
        },
        () => {
          pending ??= job; // keep the text for the next try
          onStatus("failed");
        },
      );
    return queue;
  }

  function schedule(value: T) {
    pending = { value };
    onStatus("saving");
    clearTimeout(timer);
    timer = setTimeout(flush, delay);
  }

  return { schedule, flush };
}
