import React from 'react';
import Navbar from './components/Navbar';
import KlinePage from './pages/KlinePage';

const App: React.FC = () => {
  return (
    <div className="App">
      <Navbar />
      <KlinePage />
    </div>
  );
};

export default App;
