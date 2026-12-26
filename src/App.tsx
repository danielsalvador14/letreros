import { useCallback, useState } from 'react';
import Login from './components/Login';
import Workspace from './components/Workspace';
import { resumeSession, type Source } from './lib/source';

export default function App() {
  const [source, setSource] = useState<Source | null>(resumeSession);
  const [notice, setNotice] = useState('');

  const onExit = useCallback((reason: string) => {
    setNotice(reason);
    setSource(null);
  }, []);

  return source ? <Workspace source={source} onExit={onExit} /> : <Login notice={notice} onSource={setSource} />;
}
