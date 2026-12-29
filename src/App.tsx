import { useCallback, useEffect, useState } from 'react';
import Login from './components/Login';
import Workspace from './components/Workspace';
import { isRecord } from './lib/config';
import { canRead } from './lib/google';
import { forgetPhotos } from './lib/photoCache';
import { demoSource, isFolder, openFolder, type Folder, type Source } from './lib/source';
import { readStorage, writeStorage } from './lib/storage';

const FOLDERS_KEY = 'letreros:carpetas';

interface Saved {
  folders: readonly Folder[];
  /** Carpeta que se abre sola al volver; null después de «Salir». */
  openId: string | null;
}

function loadSaved(): Saved {
  const raw = readStorage(FOLDERS_KEY);
  const folders = isRecord(raw) && Array.isArray(raw.folders) ? raw.folders.filter(isFolder) : [];
  const openId = isRecord(raw) && folders.some((f) => f.id === raw.openId) ? String(raw.openId) : null;
  return { folders, openId };
}

const addFolder = (folders: readonly Folder[], folder: Folder): Folder[] => [folder, ...folders.filter((f) => f.id !== folder.id)];

export default function App() {
  const [saved, setSaved] = useState(loadSaved);
  const [source, setSource] = useState<Source | null>(() => {
    const folder = saved.folders.find((f) => f.id === saved.openId);
    return folder && canRead ? openFolder(folder) : null;
  });

  useEffect(() => writeStorage(FOLDERS_KEY, saved), [saved]);

  const onOpen = (folder: Folder) => {
    setSaved((s) => ({ folders: addFolder(s.folders, folder), openId: folder.id }));
    setSource(openFolder(folder));
  };
  const onExit = useCallback(() => {
    setSaved((s) => ({ ...s, openId: null }));
    setSource(null);
  }, []);

  if (source) return <Workspace source={source} onExit={onExit} />;
  return (
    <Login
      folders={canRead ? saved.folders : []}
      onSave={(folder) => setSaved((s) => ({ ...s, folders: addFolder(s.folders, folder) }))}
      onForget={(id) => {
        setSaved((s) => ({ ...s, folders: s.folders.filter((f) => f.id !== id) }));
        void forgetPhotos(id);
      }}
      onOpen={onOpen}
      onDemo={() => setSource(demoSource)}
    />
  );
}
