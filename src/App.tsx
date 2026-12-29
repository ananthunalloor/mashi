import { useEffect, useState } from "react";

import { EditorScreen } from "./editor/EditorScreen";
import { HomeScreen } from "./notes/HomeScreen";

export default function App() {
  const [openNoteId, setOpenNoteId] = useState<string>();
  const [query, setQuery] = useState(""); // stays when you go back from a note

  // An open note adds a history entry, so that the Android back button closes it.
  useEffect(() => {
    const close = () => setOpenNoteId(undefined);
    window.addEventListener("popstate", close);
    return () => window.removeEventListener("popstate", close);
  }, []);

  function open(id: string) {
    history.pushState({ note: id }, "");
    setOpenNoteId(id);
  }

  if (openNoteId) return <EditorScreen noteId={openNoteId} onBack={() => history.back()} />;
  return <HomeScreen query={query} onQueryChange={setQuery} onOpen={open} />;
}
